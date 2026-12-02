import { useState } from 'react';
import {
  AirplaneTilt,
  ArrowsClockwise,
  CloudRain,
  MapPin,
  WarningCircle,
} from '@phosphor-icons/react';
import { HOTELS } from '../data/hotels';
import { FLIGHTS, ITINERARY_DAYS } from '../data/itinerary';
import { POI_BY_ID } from '../data/pois';
import type { ActiveRoute, ItineraryDay } from '../data/types';
import { estimateDriveMinutes, formatDuration, getCategoryColor } from '../utils/format';

interface ItineraryTabProps {
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  onShowRoute: (route: ActiveRoute, focusCoords?: [number, number], focusId?: string) => void;
  flightCardRef?: React.RefObject<HTMLDivElement | null>;
}

export function ItineraryTab({
  selectedPhase1Id,
  selectedPhase2Id,
  onShowRoute,
  flightCardRef,
}: ItineraryTabProps) {
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [planBActive, setPlanBActive] = useState<Record<number, boolean>>({});

  const getBaseHotel = (phase: 1 | 2) => {
    const id = phase === 1 ? selectedPhase1Id : selectedPhase2Id;
    return HOTELS.find((h) => h.id === id) ?? HOTELS[0];
  };

  const plotDayRoute = (day: ItineraryDay, usePlanB: boolean) => {
    const baseHotel = getBaseHotel(day.phase);
    const phase2Hotel = getBaseHotel(2);
    const ids = usePlanB && day.planBPoiIds ? day.planBPoiIds : day.poiIds;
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
            color: '#0284C7',
          });
        }
        day1Seq.push({
          id: poi.id,
          name: poi.name,
          coords: poi.coords,
          color: getCategoryColor(poi.category),
        });
      });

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

      if (day.day === 5) {
        const transferMins = estimateDriveMinutes(prevCoords, phase2Hotel.coords);
        totalMins += transferMins;
        stops.push({
          id: phase2Hotel.id,
          name: `${phase2Hotel.id} · ${phase2Hotel.name} (Check-in)`,
          coords: phase2Hotel.coords,
          minutes: transferMins,
          color: '#EA580C',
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
      color: day.phase === 1 ? '#0284C7' : '#EA580C',
      isSequential: true,
    });
  };

  const togglePlanB = (day: ItineraryDay) => {
    const nextState = !planBActive[day.day];
    setPlanBActive((prev) => ({ ...prev, [day.day]: nextState }));
    plotDayRoute(day, nextState);
  };

  const focusSinglePoi = (poiId: string, phase: 1 | 2) => {
    const poi = POI_BY_ID[poiId];
    if (!poi) return;
    const baseHotel = getBaseHotel(phase);
    const mins = estimateDriveMinutes(baseHotel.coords, poi.coords);
    onShowRoute(
      {
        kind: 'poi-focus',
        title: `${baseHotel.id} -> ${poi.name}`,
        subtitle: `${poi.area} · Est. ${formatDuration(mins)}`,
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

  return (
    <div className="space-y-4">
      {/* Locked-In Scoot Flights Timeline Card */}
      <div
        ref={flightCardRef}
        className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5"
      >
        <div className="flex items-center gap-2">
          <AirplaneTilt size={18} weight="bold" className="text-[#0284C7]" aria-hidden="true" />
          <h2 className="font-display text-[17px] font-semibold text-slate-900">
            Locked-In Scoot Flights (SIN ↔ OKA)
          </h2>
        </div>
        <div className="divide-y divide-slate-100 text-[13px]">
          {FLIGHTS.map((f) => (
            <div key={f.flightNumber} className="py-2 first:pt-0 last:pb-0 space-y-0.5 tabular-nums">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>
                  {f.sector} · {f.flightNumber}
                </span>
                <span className="text-[#0284C7]">
                  {f.depart.split('·')[1]?.trim()} → {f.arrive.split('·')[1]?.trim()}
                </span>
              </div>
              <div className="text-slate-600">{f.prep}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 12 Clickable Day Cards */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-[17px] font-semibold text-slate-900">
            12-Day Schedule (Dec 10 to 21)
          </h2>
          <span className="text-[13px] text-slate-600">
            Bases: {selectedPhase1Id} &amp; {selectedPhase2Id}
          </span>
        </div>

        <div className="space-y-2.5">
          {ITINERARY_DAYS.map((day) => {
            const isSelected = activeDay === day.day;
            const usePlanB = Boolean(planBActive[day.day]);
            const poiList = usePlanB && day.planBPoiIds ? day.planBPoiIds : day.poiIds;
            const phaseColor = day.phase === 1 ? '#0284C7' : '#EA580C';

            return (
              <div
                key={day.day}
                className={`rounded-xl border bg-white p-3.5 transition-surface ${
                  isSelected ? 'border-slate-900 ring-1 ring-slate-900' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => plotDayRoute(day, usePlanB)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold tabular-nums">
                      <span style={{ color: phaseColor }}>
                        Day {day.day} · {day.dateLabel}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-700">{day.modeLabel}</span>
                      {day.weatherSensitivity === 'High' && (
                        <span className="inline-flex items-center gap-1 text-amber-700">
                          <CloudRain size={14} aria-hidden="true" />
                          <span>Weather-sensitive</span>
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[14px] font-semibold text-slate-900">
                      {day.title}
                    </div>
                  </button>

                  {day.planBPoiIds && (
                    <button
                      type="button"
                      onClick={() => togglePlanB(day)}
                      aria-pressed={usePlanB}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
                        usePlanB
                          ? 'bg-amber-600 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <ArrowsClockwise size={13} aria-hidden="true" />
                      <span>{usePlanB ? 'Plan B On' : 'Try Plan B'}</span>
                    </button>
                  )}
                </div>

                <p className="mt-1.5 text-[13px] text-slate-600">
                  {usePlanB && day.planBNote ? day.planBNote : day.summary}
                </p>

                {/* Interactive POI pills with live weekday closed-day guard */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {poiList.map((poiId) => {
                    const poi = POI_BY_ID[poiId];
                    if (!poi) return null;
                    const isClosedToday = poi.closedDays?.includes(day.weekday) ?? false;
                    return (
                      <button
                        key={poi.id}
                        type="button"
                        onClick={() => focusSinglePoi(poi.id, day.phase)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[13px] transition-surface cursor-pointer ${
                          isClosedToday
                            ? 'border-red-300 bg-red-50 text-red-800 hover:bg-red-100'
                            : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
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
                          style={{ color: isClosedToday ? '#DC2626' : getCategoryColor(poi.category) }}
                          aria-hidden="true"
                        />
                        <span>{poi.name}</span>
                        {isClosedToday && (
                          <WarningCircle size={13} weight="fill" className="text-red-600" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
