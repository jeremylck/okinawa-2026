import { describe, expect, it } from 'vitest';
import { HOTELS } from '../data/hotels';
import { ITINERARY_DAYS } from '../data/itinerary';
import { buildDayRoutePlan } from '../utils/itineraryRoute';

describe('buildDayRoutePlan', () => {
  const p1 = HOTELS.find((h) => h.phase === 1)!;
  const p2 = HOTELS.find((h) => h.phase === 2)!;

  it('starts Day 1 at OKA airport and returns to Phase 1 hotel', () => {
    const day1 = ITINERARY_DAYS.find((d) => d.day === 1)!;
    const plan = buildDayRoutePlan(day1, false, p1, p2, {}, {});

    expect(plan.origin.id).toBe('oka-airport');
    expect(plan.legs[0].to.id).toBe('orix-toyosaki');
    expect(plan.legs.some((l) => l.to.id === p1.id)).toBe(true);
    expect(plan.returnLeg).not.toBeNull();
    expect(plan.returnLeg?.to.id).toBe(p1.id);
  });

  it('models Day 5 transfer south ending at Phase 2 hotel with no return leg to Phase 1', () => {
    const day5 = ITINERARY_DAYS.find((d) => d.day === 5)!;
    const plan = buildDayRoutePlan(day5, false, p1, p2, {}, {});

    expect(plan.origin.id).toBe(p1.id);
    expect(plan.legs[plan.legs.length - 1].to.id).toBe(p2.id);
    expect(plan.returnLeg).toBeNull();
  });

  it('reroutes around skipped stops and switches to Plan B items', () => {
    const day3 = ITINERARY_DAYS.find((d) => d.day === 3)!;
    const planWithSkip = buildDayRoutePlan(
      day3,
      false,
      p1,
      p2,
      { 'd3-arashiyama': 'skipped' },
      {}
    );

    expect(planWithSkip.legs.some((l) => l.to.id === 'arashiyama-deck')).toBe(false);
    const busenaLeg = planWithSkip.legs.find((l) => l.to.id === 'busena-marine-park');
    expect(busenaLeg?.from.id).toBe('kouri-ocean-tower');

    const planB = buildDayRoutePlan(day3, true, p1, p2, {}, {});
    expect(planB.legs[0].to.id).toBe('ryukyu-mura');
  });

  it('uses resolved OSRM roadTimes overrides when provided', () => {
    const day1 = ITINERARY_DAYS.find((d) => d.day === 1)!;
    const plan = buildDayRoutePlan(day1, false, p1, p2, {}, {
      'oka-airport->orix-toyosaki': { minutes: 14, distanceKm: 6.2 },
    });

    expect(plan.legs[0].minutes).toBe(14);
    expect(plan.legs[0].distanceKm).toBe(6.2);
    expect(plan.legs[0].isRoadVerified).toBe(true);
  });
});
