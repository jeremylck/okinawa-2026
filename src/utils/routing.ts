export interface RoadLeg {
  coords: [number, number][];
  durationMinutes: number;
  distanceKm: number;
}

export interface RoadRouteResult {
  legs: RoadLeg[];
  totalDurationMinutes: number;
  totalDistanceKm: number;
}

interface OsrmStep {
  geometry?: {
    coordinates?: [number, number][];
  };
}

interface OsrmLeg {
  duration: number;
  distance: number;
  steps?: OsrmStep[];
}

interface OsrmResponse {
  code?: string;
  routes?: Array<{
    duration: number;
    distance: number;
    geometry?: {
      coordinates?: [number, number][];
    };
    legs?: OsrmLeg[];
  }>;
}

interface InFlightEntry {
  promise: Promise<RoadRouteResult | null>;
  subscribers: number;
  controller: AbortController;
}

const STORAGE_CACHE_KEY = 'okinawa-2026-osrm-cache-v1';
const MAX_CACHE_ENTRIES = 60;
const SAVE_DEBOUNCE_MS = 300;

const memoryCache = new Map<string, RoadRouteResult>();
const inFlight = new Map<string, InFlightEntry>();

let hydrated = false;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let pagehideRegistered = false;

export function makeRoutePairKey(originId: string, destId: string): string {
  return `${originId}->${destId}`;
}

function makeCacheKey(waypoints: [number, number][]): string {
  return waypoints.map(([lat, lng]) => `${lat.toFixed(4)},${lng.toFixed(4)}`).join(';');
}

function flushCacheToStorage(): void {
  if (saveTimer !== null) {
    globalThis.clearTimeout(saveTimer);
    saveTimer = null;
  }
  try {
    if (typeof localStorage === 'undefined') return;
    const obj: Record<string, RoadRouteResult> = {};
    for (const [k, v] of memoryCache.entries()) {
      obj[k] = v;
    }
    localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

function scheduleSaveToStorage(): void {
  if (typeof window !== 'undefined' && !pagehideRegistered) {
    pagehideRegistered = true;
    window.addEventListener('pagehide', flushCacheToStorage);
  }
  if (saveTimer !== null) {
    globalThis.clearTimeout(saveTimer);
  }
  saveTimer = globalThis.setTimeout(flushCacheToStorage, SAVE_DEBOUNCE_MS);
}

function ensureHydrated(): void {
  if (hydrated) return;
  hydrated = true;
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, RoadRouteResult>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && Array.isArray(v.legs)) {
        memoryCache.set(k, v);
      }
    }
    while (memoryCache.size > MAX_CACHE_ENTRIES) {
      const oldestKey = memoryCache.keys().next().value;
      if (oldestKey === undefined) break;
      memoryCache.delete(oldestKey);
    }
  } catch {
    // Ignore malformed cache
  }
}

function touchEntry(key: string, value: RoadRouteResult, persist = false): void {
  if (memoryCache.has(key)) {
    memoryCache.delete(key);
  }
  memoryCache.set(key, value);
  while (memoryCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey === undefined) break;
    memoryCache.delete(oldestKey);
  }
  if (persist) {
    scheduleSaveToStorage();
  }
}

export function getCachedRoadRoute(waypoints: [number, number][]): RoadRouteResult | null {
  if (waypoints.length < 2) return null;
  ensureHydrated();
  const key = makeCacheKey(waypoints);
  const inMem = memoryCache.get(key);
  if (!inMem) return null;
  touchEntry(key, inMem, false);
  return inMem;
}

function roundCoord(val: number): number {
  return Math.round(val * 1e5) / 1e5;
}

function toLatLng(coords: [number, number][]): [number, number][] {
  return coords.map(([lng, lat]) => [roundCoord(lat), roundCoord(lng)]);
}

function extractLegCoords(
  leg: OsrmLeg,
  fallbackFullCoords: [number, number][]
): [number, number][] {
  if (leg.steps && leg.steps.length > 0) {
    const merged: [number, number][] = [];
    for (const step of leg.steps) {
      const stepCoords = step.geometry?.coordinates;
      if (!stepCoords || stepCoords.length === 0) continue;
      const converted = toLatLng(stepCoords);
      for (const pt of converted) {
        const last = merged[merged.length - 1];
        if (!last || last[0] !== pt[0] || last[1] !== pt[1]) {
          merged.push(pt);
        }
      }
    }
    if (merged.length >= 2) return merged;
  }
  return fallbackFullCoords;
}

function awaitWithExternalAbort(
  entry: InFlightEntry,
  externalSignal?: AbortSignal
): Promise<RoadRouteResult | null> {
  if (!externalSignal) {
    return entry.promise.finally(() => {
      entry.subscribers = Math.max(0, entry.subscribers - 1);
    });
  }

  return new Promise<RoadRouteResult | null>((resolve) => {
    let settled = false;

    const cleanup = () => {
      externalSignal.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      entry.subscribers = Math.max(0, entry.subscribers - 1);
      if (entry.subscribers === 0) {
        entry.controller.abort();
      }
      resolve(null);
    };

    if (externalSignal.aborted) {
      onAbort();
      return;
    }

    externalSignal.addEventListener('abort', onAbort, { once: true });

    entry.promise.then(
      (result) => {
        if (settled) return;
        settled = true;
        cleanup();
        entry.subscribers = Math.max(0, entry.subscribers - 1);
        resolve(result);
      },
      () => {
        if (settled) return;
        settled = true;
        cleanup();
        entry.subscribers = Math.max(0, entry.subscribers - 1);
        resolve(null);
      }
    );
  });
}

/**
 * Fetch road-following driving route from keyless public OSRM API.
 * Deduplicates concurrent identical requests and returns null on failure, timeout, or cancellation.
 */
export async function fetchRoadRoute(
  waypoints: [number, number][],
  externalSignal?: AbortSignal
): Promise<RoadRouteResult | null> {
  if (waypoints.length < 2) return null;
  if (externalSignal?.aborted) return null;

  const cached = getCachedRoadRoute(waypoints);
  if (cached) return cached;

  const key = makeCacheKey(waypoints);
  const existing = inFlight.get(key);
  if (existing) {
    existing.subscribers += 1;
    return awaitWithExternalAbort(existing, externalSignal);
  }

  const coordStr = waypoints.map(([lat, lng]) => `${lng},${lat}`).join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&steps=true&geometries=geojson`;

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), 7000);

  const promise = (async (): Promise<RoadRouteResult | null> => {
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return null;

      const data = (await res.json()) as OsrmResponse;
      const route = data.routes?.[0];
      if (data.code !== 'Ok' || !route || !route.legs || route.legs.length === 0) {
        return null;
      }

      const fullCoords = route.geometry?.coordinates ? toLatLng(route.geometry.coordinates) : [];
      const legs: RoadLeg[] = route.legs.map((leg) => ({
        coords: extractLegCoords(leg, fullCoords),
        durationMinutes: Math.max(1, Math.round(leg.duration / 60)),
        distanceKm: leg.distance / 1000,
      }));

      const result: RoadRouteResult = {
        legs,
        totalDurationMinutes: Math.max(1, Math.round(route.duration / 60)),
        totalDistanceKm: route.distance / 1000,
      };

      touchEntry(key, result, true);
      return result;
    } catch {
      return null;
    } finally {
      globalThis.clearTimeout(timeoutId);
      inFlight.delete(key);
    }
  })();

  const entry: InFlightEntry = {
    promise,
    subscribers: 1,
    controller,
  };
  inFlight.set(key, entry);

  return awaitWithExternalAbort(entry, externalSignal);
}

export function resetRoutingCacheForTests(): void {
  if (saveTimer !== null) {
    globalThis.clearTimeout(saveTimer);
    saveTimer = null;
  }
  for (const entry of inFlight.values()) {
    entry.controller.abort();
  }
  inFlight.clear();
  memoryCache.clear();
  hydrated = false;
}
