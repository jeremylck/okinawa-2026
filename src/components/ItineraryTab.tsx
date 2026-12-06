import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AirplaneTilt,
  ArrowCounterClockwise,
  ArrowDown,
  ArrowUUpLeft,
  Car,
  CheckSquare,
  CloudRain,
  MapPin,
  MinusSquare,
  Square,
  WarningCircle,
} from '@phosphor-icons/react';
import { HOTELS } from '../data/hotels';
import { FLIGHTS, ITINERARY_DAYS } from '../data/itinerary';
import { POI_BY_ID } from '../data/pois';
import type {
  ActiveRoute,
  ItineraryDay,
  ItineraryItemStatus,
  ResolvedRoadTime,
} from '../data/types';
import { estimateDriveMinutes, formatDuration, getCategoryColor } from '../utils/format';
import {
  buildDayActiveRoute,
  buildDayRoutePlan,
  type DayRoutePlan,
  type RouteNode,
} from '../utils/itineraryRoute';
import { getCachedRoadRoute, makeRoutePairKey } from '../utils/routing';

interface ItineraryTabProps {
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  roadTimes: Record<string, ResolvedRoadTime>;
  activeRouteKind: ActiveRoute['kind'] | null;
  itineraryStatus: Record<string, ItineraryItemStatus>;
  onSetItemStatus: (itemId: string, status: ItineraryItemStatus | null) => void;
  onResetItineraryStatus: () => void;
  onShowRoute: (
    route: ActiveRoute,
    focusCoords?: [number, number],
    focusId?: string,
    options?: { preserveMobileView?: boolean }
  ) => void;
  flightCardRef?: React.RefObject<HTMLDivElement | null>;
}

export function ItineraryTab({
  selectedPhase1Id,
  selectedPhase2Id,
  roadTimes,
  activeRouteKind,
  itineraryStatus,
  onSetItemStatus,
  onResetItineraryStatus,
  onShowRoute,
  flightCardRef,
}: ItineraryTabProps) {
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [planBActive, setPlanBActive] = useState<Record<number, boolean>>({});

  const phase1Hotel = useMemo(
    () => HOTELS.find((h) => h.id === selectedPhase1Id) ?? HOTELS[0],
    [selectedPhase1Id]
  );
  const phase2Hotel = useMemo(
    () => HOTELS.find((h) => h.id === selectedPhase2Id) ?? HOTELS[0],
    [selectedPhase2Id]
  );

  const dayPlans = useMemo(() => {
    const map: Record<number, DayRoutePlan> = {};
    ITINERARY_DAYS.forEach((day) => {
      const usePlanB = Boolean(planBActive[day.day]);
      map[day.day] = buildDayRoutePlan(
        day,
        usePlanB,
        phase1Hotel,
        phase2Hotel,
        itineraryStatus,
        roadTimes
      );
    });
    return map;
  }, [planBActive, phase1Hotel, phase2Hotel, itineraryStatus, roadTimes]);

  // Compute overall trip progress across active Plan A / Plan B items
  const progressStats = useMemo(() => {
    let total = 0;
    let done = 0;
    let skipped = 0;
    ITINERARY_DAYS.forEach((day) => {
      const items = planBActive[day.day] && day.planBItems ? day.planBItems : day.items;
      items.forEach((item) => {
        total += 1;
        const st = itineraryStatus[item.id];
        if (st === 'done') done += 1;
        else if (st === 'skipped') skipped += 1;
      });
    });
    return { total, done, skipped };
  }, [itineraryStatus, planBActive]);

  const plotDayRoute = (
    day: ItineraryDay,
    usePlanB: boolean,
    statusOverride?: Record<string, ItineraryItemStatus>,
    preserveMobileView = false
  ) => {
    const plan =
      statusOverride !== undefined
        ? buildDayRoutePlan(day, usePlanB, phase1Hotel, phase2Hotel, statusOverride, roadTimes)
        : dayPlans[day.day] ??
          buildDayRoutePlan(day, usePlanB, phase1Hotel, phase2Hotel, itineraryStatus, roadTimes);

    setActiveDay(day.day);
    onShowRoute(
      buildDayActiveRoute(day, usePlanB, plan),
      undefined,
      undefined,
      preserveMobileView ? { preserveMobileView: true } : undefined
    );
  };

  // Silently re-plot active day loop when base hotel selection changes
  const activeRouteKindRef = useRef(activeRouteKind);
  activeRouteKindRef.current = activeRouteKind;
  const activeDayRef = useRef(activeDay);
  activeDayRef.current = activeDay;
  const planBActiveRef = useRef(planBActive);
  planBActiveRef.current = planBActive;
  const itineraryStatusRef = useRef(itineraryStatus);
  itineraryStatusRef.current = itineraryStatus;
  const roadTimesRef = useRef(roadTimes);
  roadTimesRef.current = roadTimes;
  const onShowRouteRef = useRef(onShowRoute);
  onShowRouteRef.current = onShowRoute;

  useEffect(() => {
    const currentDayNum = activeDayRef.current;
    if (currentDayNum === null || activeRouteKindRef.current !== 'day-loop') return;
    const day = ITINERARY_DAYS.find((d) => d.day === currentDayNum);
    if (!day) return;
    const usePlanB = Boolean(planBActiveRef.current[day.day]);
    const p1 = HOTELS.find((h) => h.id === selectedPhase1Id) ?? HOTELS[0];
    const p2 = HOTELS.find((h) => h.id === selectedPhase2Id) ?? HOTELS[0];
    const plan = buildDayRoutePlan(
      day,
      usePlanB,
      p1,
      p2,
      itineraryStatusRef.current,
      roadTimesRef.current
    );
    onShowRouteRef.current(
      buildDayActiveRoute(day, usePlanB, plan),
      undefined,
      undefined,
      { preserveMobileView: true }
    );
  }, [selectedPhase1Id, selectedPhase2Id]);

  const setDayPlanMode = (day: ItineraryDay, nextPlanB: boolean) => {
    setPlanBActive((prev) => ({ ...prev, [day.day]: nextPlanB }));
    const plan = buildDayRoutePlan(
      day,
      nextPlanB,
      phase1Hotel,
      phase2Hotel,
      itineraryStatus,
      roadTimes
    );
    setActiveDay(day.day);
    onShowRoute(buildDayActiveRoute(day, nextPlanB, plan));
  };

  const plotSingleLeg = (
    from: RouteNode,
    to: RouteNode,
    minutes: number,
    focusId?: string
  ) => {
    onShowRoute(
      {
        kind: 'poi-focus',
        title: `${from.shortLabel} → ${to.shortLabel}`,
        subtitle: `Est. ${formatDuration(minutes)} drive from ${from.name}`,
        originId: from.id,
        originCoords: from.coords,
        originLabel: from.name,
        stops: [
          {
            id: to.id,
            name: to.name,
            coords: to.coords,
            minutes,
            color: to.color,
          },
        ],
        color: to.color,
        isSequential: false,
      },
      focusId ? to.coords : undefined,
      focusId
    );
  };

  const focusSinglePoi = (day: ItineraryDay, itemId: string, poiId: string) => {
    const poi = POI_BY_ID[poiId];
    if (!poi) return;
    const plan = dayPlans[day.day];
    const baseHotel = day.phase === 1 ? phase1Hotel : phase2Hotel;
    const baseNode: RouteNode = {
      id: baseHotel.id,
      name: `${baseHotel.id} · ${baseHotel.name}`,
      shortLabel: baseHotel.shortName ?? baseHotel.name,
      coords: baseHotel.coords,
      color: day.phase === 1 ? '#0E5A7A' : '#B84426',
    };
    const rawPrev = plan?.itemPrevNode[itemId];
    const fromNode = rawPrev && rawPrev.id !== poi.id ? rawPrev : baseNode;
    const toNode: RouteNode = {
      id: poi.id,
      name: poi.name,
      shortLabel: poi.name,
      coords: poi.coords,
      color: getCategoryColor(poi.category),
    };

    const resolved =
      roadTimes[makeRoutePairKey(fromNode.id, poi.id)] ??
      (() => {
        const cached = getCachedRoadRoute([fromNode.coords, poi.coords])?.legs[0];
        return cached
          ? { minutes: cached.durationMinutes, distanceKm: cached.distanceKm }
          : undefined;
      })();
    const mins = resolved?.minutes ?? estimateDriveMinutes(fromNode.coords, poi.coords);
    plotSingleLeg(fromNode, toNode, mins, poi.id);
  };

  const handleToggleSkip = (day: ItineraryDay, itemId: string, isCurrentlySkipped: boolean) => {
    const nextStatus = isCurrentlySkipped ? null : ('skipped' as const);
    onSetItemStatus(itemId, nextStatus);
    if (activeDay === day.day && activeRouteKind === 'day-loop') {
      const nextMap = { ...itineraryStatus };
      if (nextStatus === null) {
        delete nextMap[itemId];
      } else {
        nextMap[itemId] = nextStatus;
      }
      plotDayRoute(day, Boolean(planBActive[day.day]), nextMap, true);
    }
  };

  const handleResetProgress = () => {
    onResetItineraryStatus();
    if (activeDay !== null && activeRouteKind === 'day-loop') {
      const day = ITINERARY_DAYS.find((d) => d.day === activeDay);
      if (day) {
        plotDayRoute(day, Boolean(planBActive[day.day]), {}, true);
      }
    }
  };

  const handledPct =
    progressStats.total > 0
      ? Math.round(((progressStats.done + progressStats.skipped) / progressStats.total) * 100)
      : 0;

  return (
    <div className="space-y-5">
      {/* Locked-In Scoot Flights Boarding Ledger */}
      <div
        ref={flightCardRef}
        className="rounded-lg border border-[#DCDFD9] bg-white overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#ECEEE9] px-4 py-3">
          <div className="flex items-center gap-2">
            <AirplaneTilt size={16} weight="bold" className="text-[#0E5A7A]" aria-hidden="true" />
            <h2 className="font-display text-[18px] font-semibold text-[#0F1E28]">
              Locked-In Scoot Flights
            </h2>
          </div>
          <span className="text-[13px] font-medium text-[#4A5A66]">SIN ↔ OKA</span>
        </div>
        <div className="divide-y divide-[#ECEEE9] px-4 text-[13px]">
          {FLIGHTS.map((f) => (
            <div key={f.flightNumber} className="py-2.5 space-y-0.5 tabular-nums">
              <div className="flex items-center justify-between gap-2 font-semibold text-[#0F1E28]">
                <span>
                  {f.sector} · {f.flightNumber}
                </span>
                <span className="text-[#0E5A7A]">
                  {f.depart.split('·')[1]?.trim()} → {f.arrive.split('·')[1]?.trim()}
                </span>
              </div>
              <div className="text-[#4A5A66]">{f.prep}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Trip Progress Bar */}
      <div className="rounded-lg border border-[#DCDFD9] bg-white p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[14px] font-semibold text-[#0F1E28]">Trip Activity Progress</div>
          {(progressStats.done > 0 || progressStats.skipped > 0) && (
            <button
              type="button"
              onClick={handleResetProgress}
              className="inline-flex shrink-0 items-center gap-1 rounded border border-[#DCDFD9] bg-[#F5F6F3] px-2 py-0.5 text-[13px] font-medium text-[#4A5A66] hover:text-[#0F1E28] transition-surface cursor-pointer"
              title="Clear all done and skipped marks"
            >
              <ArrowCounterClockwise size={12} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] tabular-nums">
          <span className="font-semibold text-[#265C42] whitespace-nowrap">
            {progressStats.done} done
          </span>
          {progressStats.skipped > 0 && (
            <>
              <span className="text-[#C5CAC1]" aria-hidden="true">·</span>
              <span className="font-medium text-[#4A5A66] whitespace-nowrap">
                {progressStats.skipped} skipped
              </span>
            </>
          )}
          <span className="text-[#C5CAC1]" aria-hidden="true">·</span>
          <span className="text-[#4A5A66] whitespace-nowrap">{progressStats.total} total</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEEE9] flex">
          <div
            className="h-full bg-[#265C42] transition-surface"
            style={{
              width: `${
                progressStats.total > 0 ? (progressStats.done / progressStats.total) * 100 : 0
              }%`,
            }}
          />
          <div
            className="h-full bg-[#C5CAC1] transition-surface"
            style={{
              width: `${
                progressStats.total > 0 ? (progressStats.skipped / progressStats.total) * 100 : 0
              }%`,
            }}
          />
        </div>
        <div className="text-[13px] text-[#4A5A66] tabular-nums">
          {handledPct}% resolved ({progressStats.total - progressStats.done - progressStats.skipped}{' '}
          remaining) · Check off completed stops or mark skipped to update day map loops
        </div>
      </div>

      {/* 14-Day Architectural Timeline */}
      <section aria-labelledby="schedule-heading" className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="schedule-heading" className="font-display text-[18px] font-semibold text-[#0F1E28]">
            14-Day Schedule
          </h2>
          <span className="text-[13px] font-medium text-[#4A5A66] tabular-nums">
            Bases: {phase1Hotel.shortName ?? phase1Hotel.name} ·{' '}
            {phase2Hotel.shortName ?? phase2Hotel.name}
          </span>
        </div>

        <div className="divide-y divide-[#DCDFD9] rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
          {ITINERARY_DAYS.map((day) => {
            const isSelected = activeDay === day.day;
            const usePlanB = Boolean(planBActive[day.day]);
            const dayItems = usePlanB && day.planBItems ? day.planBItems : day.items;
            const plan = dayPlans[day.day];
            const baseHotel = day.phase === 1 ? phase1Hotel : phase2Hotel;
            const allLegsVerified =
              plan.legs.length > 0 && plan.legs.every((l) => l.isRoadVerified);
            const phaseColor = day.phase === 1 ? '#0E5A7A' : '#B84426';
            const dayNum = String(day.day).padStart(2, '0');

            const dayDone = dayItems.filter((i) => itineraryStatus[i.id] === 'done').length;
            const daySkipped = dayItems.filter((i) => itineraryStatus[i.id] === 'skipped').length;

            return (
              <div
                key={day.day}
                className={`p-3.5 transition-surface ${
                  isSelected ? 'bg-[#F5F6F3]' : 'bg-white'
                }`}
                style={{
                  boxShadow: `inset ${isSelected ? '4px' : '3px'} 0 0 ${phaseColor}`,
                }}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => plotDayRoute(day, usePlanB)}
                    className="flex flex-1 items-start gap-3 text-left cursor-pointer group"
                  >
                    <span
                      className="font-display text-[18px] font-semibold leading-none tabular-nums pt-0.5 shrink-0"
                      style={{ color: phaseColor }}
                    >
                      {dayNum}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] text-[#4A5A66] tabular-nums">
                        <span className="font-medium text-[#2E3E49]">{day.dateLabel}</span>
                        <span className="text-[#C5CAC1]" aria-hidden="true">·</span>
                        <span>{day.modeLabel}</span>
                        <span className="text-[#C5CAC1]" aria-hidden="true">·</span>
                        <span className="font-medium text-[#265C42]">
                          {dayDone}/{dayItems.length} done
                        </span>
                        {plan.legs.length > 0 && (
                          <>
                            <span className="text-[#C5CAC1]" aria-hidden="true">·</span>
                            <span>
                              {allLegsVerified ? '' : '~'}
                              {formatDuration(plan.totalDriveMinutes)} drive
                            </span>
                          </>
                        )}
                        {daySkipped > 0 && (
                          <span className="text-[#4A5A66]">({daySkipped} skipped)</span>
                        )}
                        {day.weatherSensitivity === 'High' && (
                          <>
                            <span className="text-[#C5CAC1]" aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-medium text-[#8A5E10]">
                              <CloudRain size={13} aria-hidden="true" />
                              <span>Weather-sensitive</span>
                            </span>
                          </>
                        )}
                      </div>
                      <div className="mt-0.5 text-[14px] font-semibold text-[#0F1E28] group-hover:text-[#0E5A7A] transition-surface">
                        {day.title}
                      </div>
                    </div>
                  </button>

                  {day.planBPoiIds && (
                    <div
                      role="group"
                      aria-label={`Route option for Day ${day.day}`}
                      className="inline-flex shrink-0 rounded-md border border-[#DCDFD9] bg-[#ECEEE9] p-0.5 text-[13px]"
                    >
                      <button
                        type="button"
                        onClick={() => setDayPlanMode(day, false)}
                        aria-pressed={!usePlanB}
                        className={`rounded px-2 py-0.5 font-medium transition-surface cursor-pointer ${
                          !usePlanB
                            ? 'bg-white text-[#0F1E28] shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
                            : 'text-[#4A5A66] hover:text-[#0F1E28]'
                        }`}
                      >
                        Primary
                      </button>
                      <button
                        type="button"
                        onClick={() => setDayPlanMode(day, true)}
                        aria-pressed={usePlanB}
                        className={`rounded px-2 py-0.5 font-medium transition-surface cursor-pointer ${
                          usePlanB
                            ? 'bg-[#8A5E10] text-white shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
                            : 'text-[#4A5A66] hover:text-[#0F1E28]'
                        }`}
                      >
                        Plan B
                      </button>
                    </div>
                  )}
                </div>

                {usePlanB && day.planBNote && (
                  <p className="mt-1.5 pl-8 text-[13px] font-medium text-[#8A5E10]">
                    {day.planBNote}
                  </p>
                )}

                {!usePlanB && (day.day === 6 || day.day === 11) && day.planBNote && (
                  <p className="mt-1.5 pl-8 text-[13px] text-[#4A5A66]">
                    {day.planBNote}
                  </p>
                )}

                {/* Timed Activity Checklist */}
                <ul className="mt-3 pl-8">
                  {dayItems.map((item, idx) => {
                    const status = itineraryStatus[item.id];
                    const isDone = status === 'done';
                    const isSkipped = status === 'skipped';
                    const arrivalLegs = isSkipped ? undefined : plan.itemArrivalLegs[item.id];
                    const firstLeg = arrivalLegs?.[0];
                    const secondLeg = arrivalLegs?.[1];
                    const prevItem = idx > 0 ? dayItems[idx - 1] : null;
                    const showFromLabel =
                      Boolean(firstLeg) &&
                      (firstLeg === plan.legs[0] ||
                        !prevItem ||
                        itineraryStatus[prevItem.id] === 'skipped' ||
                        Boolean(prevItem.hotelStop) ||
                        (prevItem.routePoiIds ?? prevItem.poiIds ?? []).length === 0);

                    const nextItem = idx < dayItems.length - 1 ? dayItems[idx + 1] : null;
                    const nextHasArrivalLeg =
                      Boolean(nextItem) &&
                      itineraryStatus[nextItem!.id] !== 'skipped' &&
                      Boolean(plan.itemArrivalLegs[nextItem!.id]?.[0]);
                    const isLastBeforeReturn = idx === dayItems.length - 1 && Boolean(plan.returnLeg);
                    const hasNextRow = idx < dayItems.length - 1 || Boolean(plan.returnLeg);
                    const nextIsConnector = nextHasArrivalLeg || isLastBeforeReturn;

                    return (
                      <li key={item.id}>
                        {firstLeg && (
                          <div className="flex items-stretch gap-2">
                            <div
                              className="flex w-[18px] shrink-0 flex-col items-center"
                              aria-hidden="true"
                            >
                              <span className="flex-1 border-l-[1.5px] border-dashed border-[#C5CAC1]" />
                              <svg
                                width="9"
                                height="7"
                                viewBox="0 0 10 7"
                                fill="currentColor"
                                className="-mt-0.5 shrink-0 text-[#9AA4AA]"
                              >
                                <path d="M1 1.2L5 5.4L9 1.2H1Z" />
                              </svg>
                            </div>
                            <div className="min-w-0 flex-1 py-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  plotSingleLeg(firstLeg.from, firstLeg.to, firstLeg.minutes)
                                }
                                className="-ml-1.5 inline-flex flex-wrap items-center gap-1 rounded px-1.5 py-0.5 text-[12px] font-medium text-[#4A5A66] hover:bg-[#ECEEE9]/90 hover:text-[#0F1E28] transition-surface cursor-pointer tabular-nums"
                                title={`Show route: ${firstLeg.from.name} → ${firstLeg.to.name}`}
                              >
                                <ArrowDown
                                  size={11}
                                  weight="bold"
                                  className="shrink-0 text-[#0E5A7A]"
                                  aria-hidden="true"
                                />
                                <Car
                                  size={12}
                                  weight="bold"
                                  className="shrink-0 text-[#0E5A7A]"
                                  aria-hidden="true"
                                />
                                <span>
                                  {firstLeg.isRoadVerified ? '' : '~'}
                                  {formatDuration(firstLeg.minutes)} drive
                                </span>
                                {firstLeg.isRoadVerified &&
                                  firstLeg.distanceKm !== undefined &&
                                  firstLeg.distanceKm >= 0.5 && (
                                    <span className="text-[#74828A]">
                                      · {firstLeg.distanceKm.toFixed(1)} km
                                    </span>
                                  )}
                                {showFromLabel && (
                                  <span className="text-[#74828A]">
                                    · from {firstLeg.from.shortLabel}
                                  </span>
                                )}
                                {secondLeg && (
                                  <span className="text-[#74828A]">
                                    + {secondLeg.isRoadVerified ? '' : '~'}
                                    {formatDuration(secondLeg.minutes)} to {secondLeg.to.shortLabel}
                                  </span>
                                )}
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex items-stretch gap-2">
                          <div className="flex w-[18px] shrink-0 flex-col items-center">
                            <button
                              type="button"
                              onClick={() => onSetItemStatus(item.id, isDone ? null : 'done')}
                              aria-pressed={isDone}
                              aria-label={`Mark "${item.time} ${item.label}" as ${
                                isDone ? 'not done' : 'done'
                              }`}
                              className="mt-0.5 shrink-0 cursor-pointer text-[#4A5A66] hover:text-[#0F1E28]"
                            >
                              {isDone ? (
                                <CheckSquare
                                  size={18}
                                  weight="fill"
                                  className="text-[#265C42]"
                                  aria-hidden="true"
                                />
                              ) : isSkipped ? (
                                <MinusSquare
                                  size={18}
                                  weight="fill"
                                  className="text-[#8E989E]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Square size={18} aria-hidden="true" />
                              )}
                            </button>
                            {hasNextRow && (
                              <span
                                aria-hidden="true"
                                className={`mt-1 flex-1 border-l ${
                                  nextIsConnector
                                    ? 'border-l-[1.5px] border-dashed border-[#C5CAC1]'
                                    : 'border-[#E2E5DF]'
                                }`}
                              />
                            )}
                          </div>

                          <div
                            className={`min-w-0 flex-1 ${
                              !hasNextRow
                                ? 'pb-0'
                                : nextIsConnector
                                  ? 'pb-1'
                                  : 'pb-2.5'
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="min-w-0 flex-1 text-[13px]">
                                <span
                                  className={`font-semibold tabular-nums mr-2 ${
                                    isDone || isSkipped ? 'text-[#74828A]' : 'text-[#0E5A7A]'
                                  }`}
                                >
                                  {item.time}
                                </span>
                                <span
                                  className={`font-medium ${
                                    isDone || isSkipped
                                      ? 'line-through text-[#74828A]'
                                      : 'text-[#0F1E28]'
                                  }`}
                                >
                                  {item.label}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleToggleSkip(day, item.id, isSkipped)}
                                aria-pressed={isSkipped}
                                className={`shrink-0 rounded px-1.5 py-0.5 text-[13px] font-medium transition-surface cursor-pointer ${
                                  isSkipped
                                    ? 'bg-[#2E3E49] text-white'
                                    : 'text-[#4A5A66] hover:bg-[#ECEEE9] hover:text-[#0F1E28]'
                                }`}
                              >
                                {isSkipped ? 'Skipped' : 'Skip'}
                              </button>
                            </div>

                            {item.note && (
                              <div
                                className={`mt-0.5 text-[13px] ${
                                  isDone || isSkipped ? 'text-[#8E989E]' : 'text-[#4A5A66]'
                                }`}
                              >
                                {item.note}
                              </div>
                            )}

                            {item.poiIds && item.poiIds.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {item.poiIds.map((poiId) => {
                                  const poi = POI_BY_ID[poiId];
                                  if (!poi) return null;
                                  const isClosedToday =
                                    poi.closedDays?.includes(day.weekday) ?? false;
                                  return (
                                    <button
                                      key={poi.id}
                                      type="button"
                                      onClick={() => focusSinglePoi(day, item.id, poi.id)}
                                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[13px] transition-surface cursor-pointer ${
                                        isClosedToday
                                          ? 'border-[#D68A8A] bg-[#FDF2F2] text-[#8E2424] hover:bg-[#FCE8E8]'
                                          : 'border-[#DCDFD9] bg-[#F5F6F3] text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#ECEEE9] hover:text-[#0F1E28]'
                                      }`}
                                      title={
                                        isClosedToday
                                          ? `Closed on ${day.dateLabel.split(',')[0]}`
                                          : poi.tightWindowNote ?? poi.hours
                                      }
                                    >
                                      <MapPin
                                        size={12}
                                        weight="fill"
                                        style={{
                                          color: isClosedToday
                                            ? '#A83232'
                                            : getCategoryColor(poi.category),
                                        }}
                                        aria-hidden="true"
                                      />
                                      <span>{poi.name}</span>
                                      {isClosedToday && (
                                        <WarningCircle
                                          size={13}
                                          weight="fill"
                                          className="text-[#A83232]"
                                          aria-hidden="true"
                                        />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}

                  {plan.returnLeg && (
                    <li>
                      <div className="flex items-stretch gap-2">
                        <div
                          className="flex w-[18px] shrink-0 flex-col items-center"
                          aria-hidden="true"
                        >
                          <span className="h-3 border-l-[1.5px] border-dashed border-[#C5CAC1]" />
                          <svg
                            width="9"
                            height="7"
                            viewBox="0 0 10 7"
                            fill="currentColor"
                            className="-mt-0.5 shrink-0 text-[#9AA4AA]"
                          >
                            <path d="M1 1.2L5 5.4L9 1.2H1Z" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1 py-1">
                          <button
                            type="button"
                            onClick={() =>
                              plotSingleLeg(
                                plan.returnLeg!.from,
                                plan.returnLeg!.to,
                                plan.returnLeg!.minutes
                              )
                            }
                            className="-ml-1.5 inline-flex flex-wrap items-center gap-1 rounded px-1.5 py-0.5 text-[12px] font-medium text-[#4A5A66] hover:bg-[#ECEEE9]/90 hover:text-[#0F1E28] transition-surface cursor-pointer tabular-nums"
                            title={`Show return route: ${plan.returnLeg.from.name} → ${plan.returnLeg.to.name}`}
                          >
                            <ArrowUUpLeft
                              size={12}
                              weight="bold"
                              className="shrink-0 text-[#0E5A7A]"
                              aria-hidden="true"
                            />
                            <span>
                              Return to {baseHotel.shortName ?? baseHotel.name} ·{' '}
                              {plan.returnLeg.isRoadVerified ? '' : '~'}
                              {formatDuration(plan.returnLeg.minutes)} drive
                            </span>
                            {plan.returnLeg.isRoadVerified &&
                              plan.returnLeg.distanceKm !== undefined &&
                              plan.returnLeg.distanceKm >= 0.5 && (
                                <span className="text-[#74828A]">
                                  · {plan.returnLeg.distanceKm.toFixed(1)} km
                                </span>
                              )}
                          </button>
                        </div>
                      </div>
                    </li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
