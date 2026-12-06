import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PERSISTED,
  loadInitialState,
  parseImportedState,
  sanitizePersistedState,
} from '../utils/persistence';

describe('PersistedState Sanitization & Migration', () => {
  it('preserves valid persisted fields', () => {
    const valid = sanitizePersistedState({
      currency: 'JPY',
      selectedPhase1Id: 'P1',
      selectedPhase2Id: 'N2',
      selectedCarId: 'orix-sa-asahibashi',
      phase1BreakfastMornings: 3,
      phase2BreakfastMornings: 5,
      visitedIds: ['eibun', 'usumasa'],
      itineraryStatus: { 'd1-land': 'done', 'd1-sanpuku': 'skipped' },
      checklist: {
        checked: { 'car-rental': true },
        notes: { 'car-rental': 'Ref W8365865' },
      },
    });

    expect(valid.currency).toBe('JPY');
    expect(valid.phase1BreakfastMornings).toBe(3);
    expect(valid.phase2BreakfastMornings).toBe(5);
    expect(valid.visitedIds).toEqual(['eibun', 'usumasa']);
    expect(valid.itineraryStatus).toEqual({
      'd1-land': 'done',
      'd1-sanpuku': 'skipped',
    });
    expect(valid.checklist).toEqual({
      checked: { 'car-rental': true },
      notes: { 'car-rental': 'Ref W8365865' },
    });
  });

  it('migrates removed legacy hotel IDs and clamps breakfast counts', () => {
    const migrated = sanitizePersistedState({
      currency: 'USD',
      selectedPhase1Id: 'P3',
      selectedPhase2Id: 'N4',
      selectedCarId: 'removed-car',
      phase1BreakfastMornings: 99,
      phase2BreakfastMornings: -4,
      visitedIds: ['eibun', 'nonexistent-poi', 42, 'eibun'],
      itineraryStatus: {
        'd1-land': 'done',
        'd1-bad': 'unknown',
      },
      checklist: {
        checked: { ok: true, bad: 'yes' },
        notes: { ok: 'noted', bad: 123 },
      },
    });

    expect(migrated.currency).toBe(DEFAULT_PERSISTED.currency);
    expect(migrated.selectedPhase1Id).toBe('P1');
    expect(migrated.selectedPhase2Id).toBe('N2');
    expect(migrated.selectedCarId).toBe('orix-sa-asahibashi');
    expect(migrated.phase1BreakfastMornings).toBe(4);
    expect(migrated.phase2BreakfastMornings).toBe(0);
    expect(migrated.visitedIds).toEqual(['eibun']);
    expect(migrated.itineraryStatus).toEqual({ 'd1-land': 'done' });
    expect(migrated.checklist).toEqual({
      checked: { ok: true },
      notes: { ok: 'noted' },
    });
  });

  it('falls back to defaults when storage contains corrupted JSON', () => {
    const state = loadInitialState({
      getItem: () => '{bad json',
    });
    expect(state).toEqual(DEFAULT_PERSISTED);
  });

  it('rejects non-object JSON backups and sanitizes valid backup JSON', () => {
    expect(() => parseImportedState('null', DEFAULT_PERSISTED)).toThrow();
    expect(() => parseImportedState('[1, 2, 3]', DEFAULT_PERSISTED)).toThrow();
    expect(() => parseImportedState('{not valid', DEFAULT_PERSISTED)).toThrow();

    const imported = parseImportedState(
      JSON.stringify({
        currency: 'JPY',
        selectedPhase1Id: 'P2',
        visitedIds: ['churaumi', 'missing'],
      }),
      DEFAULT_PERSISTED
    );

    expect(imported.currency).toBe('JPY');
    expect(imported.selectedPhase1Id).toBe('P1');
    expect(imported.visitedIds).toEqual(['churaumi']);
  });
});
