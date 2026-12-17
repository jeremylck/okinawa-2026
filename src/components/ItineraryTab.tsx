import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ArrowsClockwise } from './icons';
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
  classifyItineraryDay,
  type DayRoutePlan,
  type DayTemporalState,
  type RouteNode,
} from '../utils/itineraryRoute';
import { getCachedRoadRoute, makeRoutePairKey } from '../utils/routing';
import {
  fetchOkinawaWeather,
  formatJstClockTime,
  getCachedOkinawaWeather,
  type OkinawaWeatherBundle,
} from '../utils/weather';
import { FlightSummaryCard } from './itinerary/FlightSummaryCard';
import { ItineraryDayCard } from './itinerary/ItineraryDayCard';
import { TripProgressCard } from './itinerary/TripProgressCard';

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
  flightCardRef?: RefObject<HTMLDivElement | null>;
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
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [dayCollapseOverrides, setDayCollapseOverrides] = useState<Record<number, boolean>>({});
  const [weatherBundle, setWeatherBundle] = useState<OkinawaWeatherBundle | null>(
    () => getCachedOkinawaWeather()?.bundle ?? null
  );
  const [weatherRefreshing, setWeatherRefreshing] = useState(false);
  const weatherRefreshAbortRef = useRef<AbortController | null>(null);

  // Refresh JST day classification when returning to an open PWA tab on a new morning
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setNowMs(Date.now());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const cached = getCachedOkinawaWeather();
    if (cached?.isFresh) return;

    const controller = new AbortController();
    let active = true;
    setWeatherRefreshing(true);

    fetchOkinawaWeather({ signal: controller.signal })
      .then((bundle) => {
        if (active && bundle) {
          setWeatherBundle(bundle);
        }
      })
      .finally(() => {
        if (active) {
          setWeatherRefreshing(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  useEffect(() => () => weatherRefreshAbortRef.current?.abort(), []);

  const handleRefreshWeather = useCallback(() => {
    if (weatherRefreshing) return;
    weatherRefreshAbortRef.current?.abort();
    const controller = new AbortController();
    weatherRefreshAbortRef.current = controller;
    setWeatherRefreshing(true);

    fetchOkinawaWeather({ force: true, signal: controller.signal })
      .then((bundle) => {
        if (!controller.signal.aborted && bundle) {
          setWeatherBundle(bundle);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setWeatherRefreshing(false);
        }
      });
  }, [weatherRefreshing]);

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

  const plotDayRoute = useCallback(
    (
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
    },
    [phase1Hotel, phase2Hotel, roadTimes, dayPlans, itineraryStatus, onShowRoute]
  );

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

  const setDayPlanMode = useCallback(
    (day: ItineraryDay, nextPlanB: boolean) => {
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
    },
    [phase1Hotel, phase2Hotel, itineraryStatus, roadTimes, onShowRoute]
  );

  const plotSingleLeg = useCallback(
    (from: RouteNode, to: RouteNode, minutes: number, focusId?: string) => {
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
    },
    [onShowRoute]
  );

  const focusSinglePoi = useCallback(
    (day: ItineraryDay, itemId: string, poiId: string) => {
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
    },
    [dayPlans, phase1Hotel, phase2Hotel, roadTimes, plotSingleLeg]
  );

  const handleToggleSkip = useCallback(
    (day: ItineraryDay, itemId: string, isCurrentlySkipped: boolean) => {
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
    },
    [activeDay, activeRouteKind, itineraryStatus, planBActive, onSetItemStatus, plotDayRoute]
  );

  const handleResetProgress = useCallback(() => {
    onResetItineraryStatus();
    if (activeDay !== null && activeRouteKind === 'day-loop') {
      const day = ITINERARY_DAYS.find((d) => d.day === activeDay);
      if (day) {
        plotDayRoute(day, Boolean(planBActive[day.day]), {}, true);
      }
    }
  }, [onResetItineraryStatus, activeDay, activeRouteKind, planBActive, plotDayRoute]);

  const dayStates = useMemo(() => {
    const map: Record<number, DayTemporalState> = {};
    ITINERARY_DAYS.forEach((day) => {
      map[day.day] = classifyItineraryDay(day.dateIso, nowMs);
    });
    return map;
  }, [nowMs]);

  const dayStatesRef = useRef(dayStates);
  dayStatesRef.current = dayStates;

  const handleToggleCollapse = useCallback((dayNum: number) => {
    setDayCollapseOverrides((prev) => {
      const defaultCollapsed = dayStatesRef.current[dayNum] === 'past';
      const current = prev[dayNum] ?? defaultCollapsed;
      return { ...prev, [dayNum]: !current };
    });
  }, []);

  const { pastCount, collapsedPastCount, totalCollapsedCount } = useMemo(() => {
    let past = 0;
    let collapsedPast = 0;
    let totalCollapsed = 0;
    ITINERARY_DAYS.forEach((day) => {
      const isPast = dayStates[day.day] === 'past';
      const isCollapsed = dayCollapseOverrides[day.day] ?? isPast;
      if (isPast) past += 1;
      if (isPast && isCollapsed) collapsedPast += 1;
      if (isCollapsed) totalCollapsed += 1;
    });
    return {
      pastCount: past,
      collapsedPastCount: collapsedPast,
      totalCollapsedCount: totalCollapsed,
    };
  }, [dayStates, dayCollapseOverrides]);

  const handleBulkCollapseToggle = useCallback(() => {
    if (pastCount > 0 && collapsedPastCount === pastCount) {
      const expandedAll: Record<number, boolean> = {};
      ITINERARY_DAYS.forEach((day) => {
        expandedAll[day.day] = false;
      });
      setDayCollapseOverrides(expandedAll);
      return;
    }
    setDayCollapseOverrides({});
  }, [pastCount, collapsedPastCount]);

  const handlePlotDay = useCallback(
    (day: ItineraryDay, usePlanB: boolean) => {
      plotDayRoute(day, usePlanB);
    },
    [plotDayRoute]
  );

  const bulkToggleLabel =
    pastCount > 0 && collapsedPastCount === pastCount
      ? `Expand past (${pastCount})`
      : pastCount > 0
        ? 'Collapse past'
        : totalCollapsedCount > 0
          ? 'Expand all'
          : null;

  return (
    <div className="space-y-5">
      <FlightSummaryCard flights={FLIGHTS} flightCardRef={flightCardRef} />

      <TripProgressCard
        total={progressStats.total}
        done={progressStats.done}
        skipped={progressStats.skipped}
        onReset={handleResetProgress}
      />

      {/* 14-Day Architectural Timeline */}
      <section aria-labelledby="schedule-heading" className="space-y-2.5">
        <div className="space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="schedule-heading"
              className="font-display text-[18px] font-semibold text-[#0F1E28]"
            >
              14-Day Schedule
            </h2>
            {bulkToggleLabel ? (
              <button
                type="button"
                onClick={handleBulkCollapseToggle}
                className="inline-flex shrink-0 items-center rounded-md border border-[#DCDFD9] bg-white px-2.5 py-1 text-[12px] font-medium text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#ECEEE9] hover:text-[#0F1E28] transition-surface cursor-pointer tabular-nums"
              >
                {bulkToggleLabel}
              </button>
            ) : (
              <span className="text-[13px] font-medium text-[#4A5A66] tabular-nums">
                Bases: {phase1Hotel.shortName ?? phase1Hotel.name} ·{' '}
                {phase2Hotel.shortName ?? phase2Hotel.name}
              </span>
            )}
          </div>
          {bulkToggleLabel && (
            <div className="text-[12.5px] font-medium text-[#4A5A66] tabular-nums">
              Bases: {phase1Hotel.shortName ?? phase1Hotel.name} ·{' '}
              {phase2Hotel.shortName ?? phase2Hotel.name}
            </div>
          )}
        </div>

        <div className="divide-y divide-[#DCDFD9] rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
          {ITINERARY_DAYS.map((day) => {
            const usePlanB = Boolean(planBActive[day.day]);
            const baseHotel = day.phase === 1 ? phase1Hotel : phase2Hotel;
            const temporal = dayStates[day.day];
            const isPast = temporal === 'past';
            const isToday = temporal === 'today';
            const isCollapsed = dayCollapseOverrides[day.day] ?? isPast;

            return (
              <ItineraryDayCard
                key={day.day}
                day={day}
                isSelected={activeDay === day.day}
                isPast={isPast}
                isToday={isToday}
                isCollapsed={isCollapsed}
                usePlanB={usePlanB}
                plan={dayPlans[day.day]}
                baseHotel={baseHotel}
                phase1Hotel={phase1Hotel}
                phase2Hotel={phase2Hotel}
                weatherBundle={weatherBundle}
                itineraryStatus={itineraryStatus}
                onPlotDayRoute={handlePlotDay}
                onSetDayPlanMode={setDayPlanMode}
                onPlotSingleLeg={plotSingleLeg}
                onSetItemStatus={onSetItemStatus}
                onToggleSkip={handleToggleSkip}
                onFocusSinglePoi={focusSinglePoi}
                onToggleCollapse={handleToggleCollapse}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-[#4A5A66] tabular-nums">
          <span>
            {weatherBundle ? (
              <>
                Live forecast (hourly icons shown for next 72h) · Updated{' '}
                {formatJstClockTime(weatherBundle.fetchedAt)} ·{' '}
                <a
                  href="https://open-meteo.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[#0F1E28]"
                >
                  Open-Meteo
                </a>
              </>
            ) : weatherRefreshing ? (
              'Loading live forecast...'
            ) : (
              'Live forecast unavailable offline'
            )}
          </span>
          <button
            type="button"
            onClick={handleRefreshWeather}
            disabled={weatherRefreshing}
            aria-label="Refresh weather forecast"
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium text-[#4A5A66] hover:bg-[#ECEEE9] hover:text-[#0F1E28] disabled:opacity-60 transition-surface cursor-pointer"
          >
            <ArrowsClockwise
              size={12}
              className={weatherRefreshing ? 'animate-spin' : undefined}
              aria-hidden="true"
            />
            <span>{weatherRefreshing ? 'Refreshing' : weatherBundle ? 'Refresh' : 'Retry'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export default ItineraryTab;
