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

const STORAGE_CACHE_KEY = 'okinawa-2026-osrm-cache-v1';
const MAX_CACHE_ENTRIES = 60;
const memoryCache = new Map<string, RoadRouteResult>();

export function makeRoutePairKey(originId: string, destId: string): string {
  return `${originId}->${destId}`;
}

function makeCacheKey(waypoints: [number, number][]): string {
  return waypoints.map(([lat, lng]) => `${lat.toFixed(4)},${lng.toFixed(4)}`).join(';');
}

export function getCachedRoadRoute(waypoints: [number, number][]): RoadRouteResult | null {
  if (waypoints.length < 2) return null;
  const key = makeCacheKey(waypoints);
  const inMem = memoryCache.get(key);
  if (inMem) return inMem;
  const stored = loadFromLocalStorage(key);
  if (stored) {
    memoryCache.set(key, stored);
    return stored;
  }
  return null;
}

function loadFromLocalStorage(key: string): RoadRouteResult | null {
  try {
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, RoadRouteResult>;
    return parsed[key] ?? null;
  } catch {
    return null;
  }
}

function saveToLocalStorage(key: string, value: RoadRouteResult): void {
  try {
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, RoadRouteResult>) : {};
    const keys = Object.keys(parsed);
    if (keys.length >= MAX_CACHE_ENTRIES) {
      delete parsed[keys[0]];
    }
    parsed[key] = value;
    localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

function toLatLng(coords: [number, number][]): [number, number][] {
  return coords.map(([lng, lat]) => [lat, lng]);
}

function extractLegCoords(leg: OsrmLeg, fallbackFullCoords: [number, number][]): [number, number][] {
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

/**
 * Fetch road-following driving route from keyless public OSRM API.
 * Returns null on network failure, timeout, or cancellation so caller can fall back to curved arcs.
 */
export async function fetchRoadRoute(
  waypoints: [number, number][],
  externalSignal?: AbortSignal
): Promise<RoadRouteResult | null> {
  if (waypoints.length < 2) return null;

  const key = makeCacheKey(waypoints);
  const inMem = memoryCache.get(key);
  if (inMem) return inMem;

  const stored = loadFromLocalStorage(key);
  if (stored) {
    memoryCache.set(key, stored);
    return stored;
  }

  const coordStr = waypoints.map(([lat, lng]) => `${lng},${lat}`).join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&steps=true&geometries=geojson`;

  const timeoutController = new AbortController();
  const timeoutId = window.setTimeout(() => timeoutController.abort(), 7000);

  const onExternalAbort = () => timeoutController.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch(url, { signal: timeoutController.signal });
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

    memoryCache.set(key, result);
    saveToLocalStorage(key, result);
    return result;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}
