import { useMemo, useState } from 'react';
import {
  AirplaneTilt,
  ArrowCounterClockwise,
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
import { makeRoutePairKey } from '../utils/routing';

interface ItineraryTabProps {
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  roadTimes: Record<string, ResolvedRoadTime>;
  itineraryStatus: Record<string, ItineraryItemStatus>;
  onSetItemStatus: (itemId: string, status: ItineraryItemStatus | null) => void;
  onResetItineraryStatus: () => void;
  onShowRoute: (route: ActiveRoute, focusCoords?: [number, number], focusId?: string) => void;
  flightCardRef?: React.RefObject<HTMLDivElement | null>;
}

export function ItineraryTab({
  selectedPhase1Id,
  selectedPhase2Id,
  roadTimes,
  itineraryStatus,
  onSetItemStatus,
  onResetItineraryStatus,
  onShowRoute,
  flightCardRef,
}: ItineraryTabProps) {
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [planBActive, setPlanBActive] = useState<Record<number, boolean>>({});

  const getBaseHotel = (phase: 1 | 2) => {
    const id = phase === 1 ? selectedPhase1Id : selectedPhase2Id;
    return HOTELS.find((h) => h.id === id) ?? HOTELS[0];
  };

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

  const plotDayRoute = (day: ItineraryDay, usePlanB: boolean) => {
    const baseHotel = getBaseHotel(day.phase);
    const phase2Hotel = getBaseHotel(2);
    const activeItems = usePlanB && day.planBItems ? day.planBItems : day.items;
    const fallbackIds = usePlanB && day.planBPoiIds ? day.planBPoiIds : day.poiIds;

    // Derive ordered POI IDs omitting items marked skipped (fallback to all if all skipped)
    const nonSkippedPoiIds: string[] = [];
    const seen = new Set<string>();
    activeItems.forEach((item) => {
      if (itineraryStatus[item.id] === 'skipped') return;
      item.poiIds?.forEach((pid) => {
        if (!seen.has(pid)) {
          seen.add(pid);
          nonSkippedPoiIds.push(pid);
        }
      });
    });
    const ids = nonSkippedPoiIds.length > 0 ? nonSkippedPoiIds : fallbackIds;
    const stops: ActiveRoute['stops'] = [];

    let originCoords = baseHotel.coords;
    let originLabel = baseHotel.name;
    let originShort = baseHotel.id;
    let prevCoords = baseHotel.coords;
    let totalMins = 0;

    if (day.day === 1) {
      const airport = POI_BY_ID['oka-airport'];
      if (airport) {
        originCoords = airport.coords;
        originLabel = airport.name;
        originShort = 'OKA';
        prevCoords = airport.coords;
      }

      const day1Seq: Array<{ id: string; name: string; coords: [number, number]; color: string }> = [];
      ids.forEach((id) => {
        if (id === 'oka-airport') return;
        const poi = POI_BY_ID[id];
        if (!poi) return;
        if (id === 'ryukyu-no-ushi') {
          day1Seq.push({
            id: baseHotel.id,
            name: `${baseHotel.id} · ${baseHotel.name} (Check-in)`,
            coords: baseHotel.coords,
            color: '#0E5A7A',
          });
        }
        day1Seq.push({
          id: poi.id,
          name: poi.name,
          coords: poi.coords,
          color: getCategoryColor(poi.category),
        });
      });

      if (!ids.includes('ryukyu-no-ushi')) {
        day1Seq.push({
          id: baseHotel.id,
          name: `${baseHotel.id} · ${baseHotel.name} (Check-in)`,
          coords: baseHotel.coords,
          color: '#0E5A7A',
        });
      }

      day1Seq.forEach((item, idx) => {
        const mins = estimateDriveMinutes(prevCoords, item.coords);
        totalMins += mins;
        stops.push({
          id: item.id,
          name: item.name,
          coords: item.coords,
          minutes: mins,
          color: item.color,
          stepNumber: idx + 1,
        });
        prevCoords = item.coords;
      });
    } else {
      ids.forEach((id, idx) => {
        const poi = POI_BY_ID[id];
        if (!poi) return;
        const mins = estimateDriveMinutes(prevCoords, poi.coords);
        totalMins += mins;
        stops.push({
          id: poi.id,
          name: poi.name,
          coords: poi.coords,
          minutes: mins,
          color: getCategoryColor(poi.category),
          stepNumber: idx + 1,
        });
        prevCoords = poi.coords;
      });

      if (day.day === 6) {
        const transferMins = estimateDriveMinutes(prevCoords, phase2Hotel.coords);
        totalMins += transferMins;
        stops.push({
          id: phase2Hotel.id,
          name: `${phase2Hotel.id} · ${phase2Hotel.name} (Check-in)`,
          coords: phase2Hotel.coords,
          minutes: transferMins,
          color: '#B84426',
          stepNumber: stops.length + 1,
        });
      }
    }

    setActiveDay(day.day);
    onShowRoute({
      kind: 'day-loop',
      title: `Day ${day.day} (${day.dateLabel})${usePlanB ? ' · Plan B' : ''}`,
      subtitle: `From ${originShort} (${originLabel}) · ${stops.length} stops · ~${formatDuration(
        totalMins
      )} driving`,
      originCoords,
      originLabel,
      stops,
      color: day.phase === 1 ? '#0E5A7A' : '#B84426',
      isSequential: true,
    });
  };

  const setDayPlanMode = (day: ItineraryDay, nextPlanB: boolean) => {
    setPlanBActive((prev) => ({ ...prev, [day.day]: nextPlanB }));
    plotDayRoute(day, nextPlanB);
  };

  const focusSinglePoi = (poiId: string, phase: 1 | 2) => {
    const poi = POI_BY_ID[poiId];
    if (!poi) return;
    const baseHotel = getBaseHotel(phase);
    const resolved = roadTimes[makeRoutePairKey(baseHotel.id, poi.id)];
    const mins = resolved?.minutes ?? estimateDriveMinutes(baseHotel.coords, poi.coords);
    onShowRoute(
      {
        kind: 'poi-focus',
        title: `${baseHotel.id} → ${poi.name}`,
        subtitle: `${poi.area} · Est. ${formatDuration(mins)}`,
        originId: baseHotel.id,
        originCoords: baseHotel.coords,
        originLabel: baseHotel.name,
        stops: [
          {
            id: poi.id,
            name: poi.name,
            coords: poi.coords,
            minutes: mins,
            color: getCategoryColor(poi.category),
          },
        ],
        color: getCategoryColor(poi.category),
        isSequential: false,
      },
      poi.coords,
      poi.id
    );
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
              onClick={onResetItineraryStatus}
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
            Bases: {selectedPhase1Id} · {selectedPhase2Id}
          </span>
        </div>

        <div className="divide-y divide-[#DCDFD9] rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
          {ITINERARY_DAYS.map((day) => {
            const isSelected = activeDay === day.day;
            const usePlanB = Boolean(planBActive[day.day]);
            const dayItems = usePlanB && day.planBItems ? day.planBItems : day.items;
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

                {!usePlanB && day.day === 11 && day.planBNote && (
                  <p className="mt-1.5 pl-8 text-[13px] text-[#4A5A66]">
                    {day.planBNote}
                  </p>
                )}

                {/* Timed Activity Checklist */}
                <ul className="mt-2.5 pl-8 divide-y divide-[#ECEEE9]">
                  {dayItems.map((item) => {
                    const status = itineraryStatus[item.id];
                    const isDone = status === 'done';
                    const isSkipped = status === 'skipped';

                    return (
                      <li key={item.id} className="py-2 first:pt-0.5 last:pb-0.5">
                        <div className="flex items-start gap-2">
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

                          <div className="min-w-0 flex-1">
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
                                onClick={() =>
                                  onSetItemStatus(item.id, isSkipped ? null : 'skipped')
                                }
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
                                      onClick={() => focusSinglePoi(poi.id, day.phase)}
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
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
