import { POI_BY_ID } from '../data/pois';
import type {
  ActiveRoute,
  Hotel,
  ItineraryDay,
  ItineraryItemStatus,
  ResolvedRoadTime,
} from '../data/types';
import { estimateDriveMinutes, formatDuration, getCategoryColor } from './format';
import { getCachedRoadRoute, makeRoutePairKey } from './routing';
import { jstDayDiff } from './weather';

export type DayTemporalState = 'past' | 'today' | 'upcoming';

export function classifyItineraryDay(dateIso: string, nowMs = Date.now()): DayTemporalState {
  const diff = jstDayDiff(dateIso, nowMs);
  if (diff < 0) return 'past';
  if (diff === 0) return 'today';
  return 'upcoming';
}

export interface RouteNode {
  id: string;
  name: string;
  shortLabel: string;
  coords: [number, number];
  color: string;
}

export interface DayLeg {
  from: RouteNode;
  to: RouteNode;
  toItemId: string;
  toItemTime?: string;
  toItemLabel?: string;
  minutes: number;
  distanceKm?: number;
  isRoadVerified: boolean;
  stepNumber: number;
}

export interface DayRoutePlan {
  baseHotelId: string;
  origin: RouteNode;
  legs: DayLeg[];
  itemArrivalLegs: Record<string, DayLeg[]>;
  itemPrevNode: Record<string, RouteNode>;
  returnLeg: DayLeg | null;
  totalDriveMinutes: number;
  totalStops: number;
}

function makeHotelNode(hotel: Hotel, phase: 1 | 2): RouteNode {
  return {
    id: hotel.id,
    name: `${hotel.id} · ${hotel.name}`,
    shortLabel: hotel.shortName ?? hotel.name,
    coords: hotel.coords,
    color: phase === 1 ? '#0E5A7A' : '#B84426',
  };
}

function resolveLegDuration(
  from: RouteNode,
  to: RouteNode,
  cachedDayLeg: { durationMinutes: number; distanceKm: number } | undefined,
  roadTimes: Record<string, ResolvedRoadTime>
): { minutes: number; distanceKm?: number; isRoadVerified: boolean } {
  const fromRoadTimes = roadTimes[makeRoutePairKey(from.id, to.id)];
  if (fromRoadTimes) {
    return {
      minutes: fromRoadTimes.minutes,
      distanceKm: fromRoadTimes.distanceKm,
      isRoadVerified: true,
    };
  }
  if (cachedDayLeg) {
    return {
      minutes: cachedDayLeg.durationMinutes,
      distanceKm: cachedDayLeg.distanceKm,
      isRoadVerified: true,
    };
  }
  const singleCached = getCachedRoadRoute([from.coords, to.coords])?.legs[0];
  if (singleCached) {
    return {
      minutes: singleCached.durationMinutes,
      distanceKm: singleCached.distanceKm,
      isRoadVerified: true,
    };
  }
  return {
    minutes: estimateDriveMinutes(from.coords, to.coords),
    isRoadVerified: false,
  };
}

export function buildDayRoutePlan(
  day: ItineraryDay,
  usePlanB: boolean,
  phase1Hotel: Hotel,
  phase2Hotel: Hotel,
  itineraryStatus: Record<string, ItineraryItemStatus>,
  roadTimes: Record<string, ResolvedRoadTime>
): DayRoutePlan {
  const baseHotel = day.phase === 1 ? phase1Hotel : phase2Hotel;
  const baseNode = makeHotelNode(baseHotel, day.phase);

  const airport = POI_BY_ID['oka-airport'];
  const origin: RouteNode =
    day.day === 1 && airport
      ? {
          id: airport.id,
          name: airport.name,
          shortLabel: 'OKA',
          coords: airport.coords,
          color: getCategoryColor(airport.category),
        }
      : baseNode;

  const activeItems = usePlanB && day.planBItems ? day.planBItems : day.items;
  const rawLegs: Array<{
    from: RouteNode;
    to: RouteNode;
    toItemId: string;
    toItemTime: string;
    toItemLabel: string;
  }> = [];
  const itemPrevNode: Record<string, RouteNode> = {};
  let prevNode = origin;

  for (const item of activeItems) {
    itemPrevNode[item.id] = prevNode;
    if (itineraryStatus[item.id] === 'skipped') continue;

    const candidateNodes: RouteNode[] = [];
    if (item.hotelStop) {
      const targetHotel = item.hotelStop === 'phase1' ? phase1Hotel : phase2Hotel;
      candidateNodes.push(makeHotelNode(targetHotel, item.hotelStop === 'phase1' ? 1 : 2));
    } else {
      const targetIds = item.routePoiIds ?? item.poiIds ?? [];
      for (const poiId of targetIds) {
        const poi = POI_BY_ID[poiId];
        if (!poi) continue;
        candidateNodes.push({
          id: poi.id,
          name: poi.name,
          shortLabel: poi.name,
          coords: poi.coords,
          color: getCategoryColor(poi.category),
        });
      }
    }

    for (const node of candidateNodes) {
      if (node.id === prevNode.id) continue;
      rawLegs.push({
        from: prevNode,
        to: node,
        toItemId: item.id,
        toItemTime: item.time,
        toItemLabel: item.label,
      });
      prevNode = node;
    }
  }

  const dayWaypoints: [number, number][] = [origin.coords, ...rawLegs.map((l) => l.to.coords)];
  const cachedFullDay = rawLegs.length > 0 ? getCachedRoadRoute(dayWaypoints) : null;

  const legs: DayLeg[] = [];
  const itemArrivalLegs: Record<string, DayLeg[]> = {};
  let totalDriveMinutes = 0;

  rawLegs.forEach((raw, idx) => {
    const resolved = resolveLegDuration(raw.from, raw.to, cachedFullDay?.legs[idx], roadTimes);
    const leg: DayLeg = {
      from: raw.from,
      to: raw.to,
      toItemId: raw.toItemId,
      toItemTime: raw.toItemTime,
      toItemLabel: raw.toItemLabel,
      minutes: resolved.minutes,
      distanceKm: resolved.distanceKm,
      isRoadVerified: resolved.isRoadVerified,
      stepNumber: idx + 1,
    };
    legs.push(leg);
    if (!itemArrivalLegs[raw.toItemId]) {
      itemArrivalLegs[raw.toItemId] = [];
    }
    itemArrivalLegs[raw.toItemId].push(leg);
    totalDriveMinutes += leg.minutes;
  });

  let returnLeg: DayLeg | null = null;
  if (day.endsAtBase !== false && legs.length > 0 && prevNode.id !== baseHotel.id) {
    const resolvedReturn = resolveLegDuration(prevNode, baseNode, undefined, roadTimes);
    returnLeg = {
      from: prevNode,
      to: baseNode,
      toItemId: 'return-base',
      minutes: resolvedReturn.minutes,
      distanceKm: resolvedReturn.distanceKm,
      isRoadVerified: resolvedReturn.isRoadVerified,
      stepNumber: legs.length + 1,
    };
  }

  return {
    baseHotelId: baseHotel.id,
    origin,
    legs,
    itemArrivalLegs,
    itemPrevNode,
    returnLeg,
    totalDriveMinutes,
    totalStops: legs.length,
  };
}

export function buildDayActiveRoute(
  day: ItineraryDay,
  usePlanB: boolean,
  plan: DayRoutePlan
): ActiveRoute {
  const scopedIds = Array.from(
    new Set<string>([plan.origin.id, plan.baseHotelId, ...plan.legs.map((leg) => leg.to.id)])
  );

  return {
    kind: 'day-loop',
    title: `Day ${day.day} (${day.dateLabel})${usePlanB ? ' · Plan B' : ''}`,
    subtitle: `From ${plan.origin.shortLabel} · ${plan.legs.length} stops · ~${formatDuration(
      plan.totalDriveMinutes
    )} driving`,
    originId: plan.origin.id,
    originCoords: plan.origin.coords,
    originLabel: plan.origin.name,
    originShortLabel: plan.origin.shortLabel,
    scopedMarkerIds: scopedIds,
    scopedLabel: `Day ${day.day} stops`,
    stops: plan.legs.map((leg) => ({
      id: leg.to.id,
      name: leg.to.name,
      shortLabel: leg.to.shortLabel,
      coords: leg.to.coords,
      minutes: leg.minutes,
      distanceKm: leg.distanceKm,
      color: leg.to.color,
      stepNumber: leg.stepNumber,
      time: leg.toItemTime,
      itemLabel: leg.toItemLabel,
    })),
    color: day.phase === 1 ? '#0E5A7A' : '#B84426',
    isSequential: true,
  };
}
