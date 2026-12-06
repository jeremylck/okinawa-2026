import { describe, expect, it } from 'vitest';
import { HOTELS } from '../data/hotels';
import { ITINERARY_DAYS } from '../data/itinerary';
import { POIS, POI_BY_ID } from '../data/pois';
import { CAR_RENTAL_OPTIONS } from '../data/rentals';

describe('Static Trip Data Integrity', () => {
  it('has unique POI IDs and matching lookup dictionary', () => {
    const ids = POIS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const poi of POIS) {
      expect(POI_BY_ID[poi.id]).toBe(poi);
    }
  });

  it('resolves all hotel keyDestinations POI references', () => {
    for (const hotel of HOTELS) {
      for (const dest of hotel.keyDestinations) {
        expect(POI_BY_ID[dest.poiId]).toBeDefined();
      }
    }
  });

  it('resolves all itinerary POI references and has globally unique item IDs', () => {
    const seenItemIds = new Set<string>();
    for (const day of ITINERARY_DAYS) {
      for (const poiId of day.poiIds) {
        expect(POI_BY_ID[poiId]).toBeDefined();
      }
      for (const poiId of day.planBPoiIds ?? []) {
        expect(POI_BY_ID[poiId]).toBeDefined();
      }
      for (const item of [...day.items, ...(day.planBItems ?? [])]) {
        expect(seenItemIds.has(item.id)).toBe(false);
        seenItemIds.add(item.id);
        for (const poiId of item.poiIds ?? []) {
          expect(POI_BY_ID[poiId]).toBeDefined();
        }
        for (const poiId of item.routePoiIds ?? []) {
          expect(POI_BY_ID[poiId]).toBeDefined();
        }
      }
    }
  });

  it('matches dateIso weekday and avoids scheduling POIs on closed days', () => {
    for (const day of ITINERARY_DAYS) {
      const expectedWeekday = new Date(`${day.dateIso}T00:00:00Z`).getUTCDay();
      expect(day.weekday).toBe(expectedWeekday);

      for (const item of [...day.items, ...(day.planBItems ?? [])]) {
        for (const poiId of item.poiIds ?? []) {
          const poi = POI_BY_ID[poiId];
          expect(poi?.closedDays?.includes(day.weekday) ?? false).toBe(false);
        }
      }
    }
  });

  it('has car rental breakdown totals matching totalJpy', () => {
    for (const car of CAR_RENTAL_OPTIONS) {
      if (!car.breakdown) continue;
      const sum = Object.values(car.breakdown).reduce((acc, val) => acc + val, 0);
      expect(sum).toBe(car.totalJpy);
    }
  });
});
