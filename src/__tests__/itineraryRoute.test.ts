import { describe, expect, it } from 'vitest';
import { HOTELS } from '../data/hotels';
import { ITINERARY_DAYS } from '../data/itinerary';
import {
  buildDayActiveRoute,
  buildDayRoutePlan,
  classifyItineraryDay,
} from '../utils/itineraryRoute';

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
      { 'd3-tower': 'skipped' },
      {}
    );

    expect(planWithSkip.legs.some((l) => l.to.id === 'kouri-ocean-tower')).toBe(false);
    const zooLeg = planWithSkip.legs.find((l) => l.to.id === 'oka-zoo');
    expect(zooLeg?.from.id).toBe('kouri-shrimp');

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

describe('buildDayActiveRoute', () => {
  const p1 = HOTELS.find((h) => h.phase === 1)!;
  const p2 = HOTELS.find((h) => h.phase === 2)!;

  it('scopes Day 6 and Day 8 markers strictly to base hotel and numbered route stops', () => {
    const day6 = ITINERARY_DAYS.find((d) => d.day === 6)!;
    const plan = buildDayRoutePlan(day6, false, p1, p2, {}, {});
    const route = buildDayActiveRoute(day6, false, plan);

    expect(route.scopedLabel).toBe('Day 6 stops');
    expect(route.scopedMarkerIds).toEqual([
      p2.id,
      'takaesu-soba',
      'parco-city',
    ]);
    // Co-located non-route sub-POIs should not appear in scopedMarkerIds
    expect(route.scopedMarkerIds).not.toContain('lupicia-parco');

    // Stops include time and item labels for the expandable route drawer
    expect(route.stops[0]).toMatchObject({
      id: 'takaesu-soba',
      stepNumber: 1,
      time: '11:30',
    });
    expect(route.stops[1]).toMatchObject({
      id: 'parco-city',
      stepNumber: 2,
      time: '12:45–22:00',
    });

    const day8 = ITINERARY_DAYS.find((d) => d.day === 8)!;
    const day8Plan = buildDayRoutePlan(day8, false, p1, p2, {}, {});
    const day8Route = buildDayActiveRoute(day8, false, day8Plan);
    expect(day8Route.scopedMarkerIds).toEqual([p2.id, 'aeon-rycom', 'american-village']);
    expect(day8Route.scopedMarkerIds).not.toContain('nipponcha');
    expect(day8Route.scopedMarkerIds).not.toContain('goen-matcha');
    expect(day8Route.scopedMarkerIds).not.toContain('kijimuna');
  });

  it('excludes skipped stops from scopedMarkerIds and keeps base hotel on Day 1', () => {
    const day6 = ITINERARY_DAYS.find((d) => d.day === 6)!;
    const skippedPlan = buildDayRoutePlan(day6, false, p1, p2, { 'd6-parco': 'skipped' }, {});
    const skippedRoute = buildDayActiveRoute(day6, false, skippedPlan);

    expect(skippedRoute.scopedMarkerIds).toEqual([p2.id, 'takaesu-soba']);

    const day1 = ITINERARY_DAYS.find((d) => d.day === 1)!;
    const day1Plan = buildDayRoutePlan(day1, false, p1, p2, { 'd1-checkin': 'skipped' }, {});
    const day1Route = buildDayActiveRoute(day1, false, day1Plan);

    expect(day1Route.scopedMarkerIds).toContain('oka-airport');
    expect(day1Route.scopedMarkerIds).toContain(p1.id);
  });
});

describe('classifyItineraryDay', () => {
  it('classifies past, today, and upcoming days using Okinawa JST calendar date', () => {
    // 2026-12-16 15:30 UTC === 2026-12-17 00:30 JST (Day 8)
    const dec17EarlyJst = Date.UTC(2026, 11, 16, 15, 30);

    expect(classifyItineraryDay('2026-12-10', dec17EarlyJst)).toBe('past');
    expect(classifyItineraryDay('2026-12-16', dec17EarlyJst)).toBe('past');
    expect(classifyItineraryDay('2026-12-17', dec17EarlyJst)).toBe('today');
    expect(classifyItineraryDay('2026-12-18', dec17EarlyJst)).toBe('upcoming');
    expect(classifyItineraryDay('2026-12-23', dec17EarlyJst)).toBe('upcoming');
  });
});
