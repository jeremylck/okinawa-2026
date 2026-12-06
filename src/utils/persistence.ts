import { HOTELS } from '../data/hotels';
import { POI_BY_ID } from '../data/pois';
import { CAR_RENTAL_OPTIONS } from '../data/rentals';
import type { Currency, ItineraryItemStatus } from '../data/types';

export const STORAGE_KEY = 'okinawa-2026-planner-v1';

export interface ChecklistState {
  checked: Record<string, boolean>;
  notes: Record<string, string>;
}

export interface PersistedState {
  currency: Currency;
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  selectedCarId: string;
  phase1BreakfastMornings: number;
  phase2BreakfastMornings: number;
  visitedIds: string[];
  itineraryStatus: Record<string, ItineraryItemStatus>;
  checklist: ChecklistState;
}

export const DEFAULT_PERSISTED: PersistedState = {
  currency: 'SGD',
  selectedPhase1Id: 'P1',
  selectedPhase2Id: 'N2',
  selectedCarId: 'orix-sa-asahibashi',
  phase1BreakfastMornings: 2,
  phase2BreakfastMornings: 3,
  visitedIds: [],
  itineraryStatus: {},
  checklist: { checked: {}, notes: {} },
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function resolveHotelId(
  candidate: unknown,
  fallbackId: string,
  phase: 1 | 2
): string {
  if (typeof candidate === 'string' && HOTELS.some((h) => h.phase === phase && h.id === candidate)) {
    return candidate;
  }
  if (HOTELS.some((h) => h.phase === phase && h.id === fallbackId)) {
    return fallbackId;
  }
  return phase === 1 ? DEFAULT_PERSISTED.selectedPhase1Id : DEFAULT_PERSISTED.selectedPhase2Id;
}

function sanitizeChecklistChecked(
  raw: unknown,
  fallback: Record<string, boolean>
): Record<string, boolean> {
  if (!isPlainObject(raw)) return { ...fallback };
  const result: Record<string, boolean> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (typeof val === 'boolean') {
      result[key] = val;
    }
  }
  return result;
}

function sanitizeChecklistNotes(
  raw: unknown,
  fallback: Record<string, string>
): Record<string, string> {
  if (!isPlainObject(raw)) return { ...fallback };
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (typeof val === 'string') {
      result[key] = val;
    }
  }
  return result;
}

export function sanitizePersistedState(
  raw: unknown,
  fallback: PersistedState = DEFAULT_PERSISTED
): PersistedState {
  if (!isPlainObject(raw)) {
    return fallback;
  }

  const currency: Currency =
    raw.currency === 'SGD' || raw.currency === 'JPY' ? raw.currency : fallback.currency;

  const selectedPhase1Id = resolveHotelId(raw.selectedPhase1Id, fallback.selectedPhase1Id, 1);
  const selectedPhase2Id = resolveHotelId(raw.selectedPhase2Id, fallback.selectedPhase2Id, 2);

  const selectedCarId =
    typeof raw.selectedCarId === 'string' &&
    CAR_RENTAL_OPTIONS.some((c) => c.id === raw.selectedCarId)
      ? raw.selectedCarId
      : CAR_RENTAL_OPTIONS.some((c) => c.id === fallback.selectedCarId)
        ? fallback.selectedCarId
        : DEFAULT_PERSISTED.selectedCarId;

  const p1Hotel = HOTELS.find((h) => h.id === selectedPhase1Id) ?? HOTELS.find((h) => h.phase === 1)!;
  const p2Hotel = HOTELS.find((h) => h.id === selectedPhase2Id) ?? HOTELS.find((h) => h.phase === 2)!;

  const maxP1Breakfast = p1Hotel.nights;
  const maxP2Breakfast = Math.max(0, p2Hotel.nights - 1);

  const phase1BreakfastMornings =
    typeof raw.phase1BreakfastMornings === 'number' && Number.isFinite(raw.phase1BreakfastMornings)
      ? clampInt(raw.phase1BreakfastMornings, 0, maxP1Breakfast)
      : clampInt(fallback.phase1BreakfastMornings, 0, maxP1Breakfast);

  const phase2BreakfastMornings =
    typeof raw.phase2BreakfastMornings === 'number' && Number.isFinite(raw.phase2BreakfastMornings)
      ? clampInt(raw.phase2BreakfastMornings, 0, maxP2Breakfast)
      : clampInt(fallback.phase2BreakfastMornings, 0, maxP2Breakfast);

  const visitedIds = Array.isArray(raw.visitedIds)
    ? Array.from(
        new Set(
          raw.visitedIds.filter(
            (id): id is string => typeof id === 'string' && Boolean(POI_BY_ID[id])
          )
        )
      )
    : [...fallback.visitedIds];

  let itineraryStatus: Record<string, ItineraryItemStatus>;
  if (isPlainObject(raw.itineraryStatus)) {
    itineraryStatus = {};
    for (const [itemId, status] of Object.entries(raw.itineraryStatus)) {
      if (status === 'done' || status === 'skipped') {
        itineraryStatus[itemId] = status;
      }
    }
  } else {
    itineraryStatus = { ...fallback.itineraryStatus };
  }

  const rawChecklist = isPlainObject(raw.checklist) ? raw.checklist : undefined;
  const checklist: ChecklistState = {
    checked: sanitizeChecklistChecked(rawChecklist?.checked, fallback.checklist.checked),
    notes: sanitizeChecklistNotes(rawChecklist?.notes, fallback.checklist.notes),
  };

  return {
    currency,
    selectedPhase1Id,
    selectedPhase2Id,
    selectedCarId,
    phase1BreakfastMornings,
    phase2BreakfastMornings,
    visitedIds,
    itineraryStatus,
    checklist,
  };
}

export function loadInitialState(
  storage: Pick<Storage, 'getItem'> | undefined = typeof localStorage !== 'undefined'
    ? localStorage
    : undefined
): PersistedState {
  try {
    if (!storage) return DEFAULT_PERSISTED;
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed: unknown = JSON.parse(raw);
    return sanitizePersistedState(parsed, DEFAULT_PERSISTED);
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export function parseImportedState(
  jsonText: string,
  fallback: PersistedState = DEFAULT_PERSISTED
): PersistedState {
  const parsed: unknown = JSON.parse(jsonText);
  if (!isPlainObject(parsed)) {
    throw new Error('Invalid backup object');
  }
  return sanitizePersistedState(parsed, fallback);
}
