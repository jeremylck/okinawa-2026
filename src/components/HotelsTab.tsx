import { useEffect, useState } from 'react';
import {
  Bed,
  Car,
  CheckCircle,
  Coffee,
  Copy,
  MapPin,
  NavigationArrow,
  TShirt,
} from './icons';
import { HOTELS } from '../data/hotels';
import { POI_BY_ID } from '../data/pois';
import type { ActiveRoute, Currency, Hotel, ResolvedRoadTime } from '../data/types';
import {
  buildGoogleMapsUrl,
  formatDualMoney,
  formatDuration,
  formatMoney,
  formatSqmRate,
} from '../utils/format';
import { fetchRoadRoute, getCachedRoadRoute, makeRoutePairKey } from '../utils/routing';

interface HotelsTabProps {
  currency: Currency;
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  roadTimes: Record<string, ResolvedRoadTime>;
  onRoadTimesResolved: (updates: Record<string, ResolvedRoadTime>) => void;
  onSelectBaseHotel: (phase: 1 | 2, hotelId: string) => void;
  onShowRoute: (route: ActiveRoute, focusCoords?: [number, number], focusId?: string) => void;
  onNotify: (msg: string) => void;
}

export function HotelsTab({
  currency,
  selectedPhase1Id,
  selectedPhase2Id,
  roadTimes,
  onRoadTimesResolved,
  onSelectBaseHotel,
  onShowRoute,
  onNotify,
}: HotelsTabProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => ({
    [selectedPhase1Id || 'P1']: true,
    [selectedPhase2Id || 'N2']: true,
  }));

  const phase1Hotels = HOTELS.filter((h) => h.phase === 1);
  const phase2Hotels = HOTELS.filter((h) => h.phase === 2);
  const topP1 = phase1Hotels.find((h) => h.isTopPick) ?? phase1Hotels[0];
  const topN2 = phase2Hotels.find((h) => h.isTopPick) ?? phase2Hotels[0];
  const totalNights = topP1.nights + topN2.nights;
  const recommendedTotalJpy = topP1.totalJpy + topN2.totalJpy;

  // Prefetch real OSRM road driving times for expanded hotels' key destinations
  useEffect(() => {
    const expandedHotels = HOTELS.filter((h) => expandedIds[h.id]);
    if (expandedHotels.length === 0) return;

    const controller = new AbortController();
    const cachedUpdates: Record<string, ResolvedRoadTime> = {};
    const toFetch: Array<{ hotelId: string; hotelCoords: [number, number]; poiId: string; coords: [number, number] }> = [];

    expandedHotels.forEach((hotel) => {
      hotel.keyDestinations.forEach((dest) => {
        if (dest.mode === 'walk' || dest.mode === 'rail') return;
        const poi = POI_BY_ID[dest.poiId];
        if (!poi) return;
        const key = makeRoutePairKey(hotel.id, dest.poiId);
        const cached = getCachedRoadRoute([hotel.coords, poi.coords]);
        if (cached?.legs[0]) {
          cachedUpdates[key] = {
            minutes: cached.legs[0].durationMinutes,
            distanceKm: cached.legs[0].distanceKm,
          };
        } else {
          toFetch.push({
            hotelId: hotel.id,
            hotelCoords: hotel.coords,
            poiId: dest.poiId,
            coords: poi.coords,
          });
        }
      });
    });

    if (Object.keys(cachedUpdates).length > 0) {
      onRoadTimesResolved(cachedUpdates);
    }

    if (toFetch.length === 0) return;

    const loadMissing = async () => {
      for (let i = 0; i < toFetch.length; i += 2) {
        if (controller.signal.aborted) return;
        const batch = toFetch.slice(i, i + 2);
        const results = await Promise.all(
          batch.map((item) => fetchRoadRoute([item.hotelCoords, item.coords], controller.signal))
        );
        if (controller.signal.aborted) return;
        const batchUpdates: Record<string, ResolvedRoadTime> = {};
        results.forEach((res, idx) => {
          const leg = res?.legs[0];
          if (leg) {
            batchUpdates[makeRoutePairKey(batch[idx].hotelId, batch[idx].poiId)] = {
              minutes: leg.durationMinutes,
              distanceKm: leg.distanceKm,
            };
          }
        });
        if (Object.keys(batchUpdates).length > 0) {
          onRoadTimesResolved(batchUpdates);
        }
      }
    };

    void loadMissing();

    return () => {
      controller.abort();
    };
  }, [expandedIds, onRoadTimesResolved]);

  const handleExpandHotel = (hotel: Hotel) => {
    const willExpand = !expandedIds[hotel.id];
    setExpandedIds((prev) => ({ ...prev, [hotel.id]: willExpand }));
    if (!willExpand) return;
    const phaseColor = hotel.phase === 1 ? '#0E5A7A' : '#B84426';
    const stops = hotel.keyDestinations
      .map((d) => {
        const poi = POI_BY_ID[d.poiId];
        if (!poi) return null;
        const resolved = roadTimes[makeRoutePairKey(hotel.id, d.poiId)];
        return {
          id: poi.id,
          name: d.label,
          coords: poi.coords,
          minutes: d.mode === 'walk' || d.mode === 'rail' ? d.minutes : resolved?.minutes ?? d.minutes,
          mode: d.mode,
          color: phaseColor,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    onShowRoute(
      {
        kind: 'hotel-all',
        title: `${hotel.id} · ${hotel.name}`,
        subtitle: `Showing ${stops.length} key destination routes from ${hotel.locationLabel}`,
        originId: hotel.id,
        originCoords: hotel.coords,
        originLabel: hotel.name,
        stops,
        color: phaseColor,
        isSequential: false,
      },
      hotel.coords,
      hotel.id
    );
  };

  const handleIsolateDestination = (
    hotel: Hotel,
    poiId: string,
    label: string,
    minutes: number,
    mode: 'drive' | 'walk' | 'rail' | 'taxi'
  ) => {
    const poi = POI_BY_ID[poiId];
    if (!poi) return;
    const phaseColor = hotel.phase === 1 ? '#0E5A7A' : '#B84426';
    const resolved = roadTimes[makeRoutePairKey(hotel.id, poiId)];
    const effectiveMinutes = mode === 'walk' || mode === 'rail' ? minutes : resolved?.minutes ?? minutes;
    onShowRoute(
      {
        kind: 'hotel-single',
        title: `${hotel.id} → ${label}`,
        subtitle:
          mode === 'walk' || mode === 'rail'
            ? `Estimated ${mode} time: ${formatDuration(effectiveMinutes)}`
            : `Estimated travel time: ${formatDuration(effectiveMinutes)}`,
        originId: hotel.id,
        originCoords: hotel.coords,
        originLabel: hotel.name,
        stops: [
          {
            id: poi.id,
            name: label,
            coords: poi.coords,
            minutes: effectiveMinutes,
            mode,
            color: phaseColor,
          },
        ],
        color: phaseColor,
        isSequential: false,
      },
      poi.coords,
      poi.id
    );
  };

  const handleCopyJapanese = (jp: string) => {
    navigator.clipboard?.writeText(jp).then(
      () => onNotify(`Copied for car GPS: ${jp}`),
      () => onNotify(`Car GPS name: ${jp}`)
    );
  };

  const renderHotelList = (list: Hotel[], phase: 1 | 2) => {
    const selectedId = phase === 1 ? selectedPhase1Id : selectedPhase2Id;
    const accentColor = phase === 1 ? '#0E5A7A' : '#B84426';
    const softBg = phase === 1 ? '#EBF4F7' : '#FAF0EC';

    return (
      <div className="divide-y divide-[#DCDFD9] rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
        {list.map((hotel) => {
          const isExpanded = Boolean(expandedIds[hotel.id]);
          const isBase = selectedId === hotel.id;

          return (
            <div
              key={hotel.id}
              className={`p-3.5 transition-surface ${isBase ? 'bg-[#FAFBF9]' : 'bg-white'}`}
              style={isBase ? { boxShadow: `inset 3px 0 0 ${accentColor}` } : undefined}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleExpandHotel(hotel)}
                  aria-expanded={isExpanded}
                  className="flex flex-1 items-start gap-2.5 text-left cursor-pointer group"
                >
                  <span
                    className="mt-0.5 inline-flex h-7 w-9 shrink-0 items-center justify-center rounded-md text-[13px] font-semibold tabular-nums transition-surface"
                    style={
                      isBase
                        ? { backgroundColor: accentColor, color: '#FFFFFF' }
                        : { backgroundColor: softBg, color: accentColor }
                    }
                  >
                    {hotel.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-[#0F1E28] leading-snug group-hover:text-[#0E5A7A] transition-surface">
                      {hotel.name}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[#4A5A66] tabular-nums">
                      {hotel.locationLabel} · {hotel.sqm} sqm · ★ {hotel.rating.toFixed(1)}
                    </div>
                    {hotel.pickBadge && (
                      <div className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#8A5E10]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C59638]" aria-hidden="true" />
                        <span>{hotel.pickBadge}</span>
                      </div>
                    )}
                  </div>
                </button>

                <div className="shrink-0 text-right tabular-nums">
                  <div className="text-[14px] font-semibold text-[#0F1E28]">
                    {formatMoney(hotel.nightlyJpy, currency)}
                    <span className="text-[13px] font-normal text-[#4A5A66]">/nt</span>
                  </div>
                  <div className="text-[13px] text-[#4A5A66]">
                    {formatMoney(hotel.totalJpy, currency)} ({hotel.nights}n)
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="mt-3.5 border-t border-[#ECEEE9] pt-3.5 space-y-3.5 text-[13px] text-[#2E3E49]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-[#0F1E28] tabular-nums">
                      {hotel.roomSummary} · {formatSqmRate(hotel.totalJpy, hotel.nights, hotel.sqm, currency)}/nt
                    </span>
                    {list.length === 1 ? (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0F1E28] px-3 py-1.5 text-[13px] font-medium text-white">
                        <CheckCircle size={14} weight="fill" aria-hidden="true" />
                        <span>Locked-In Phase {phase} Base</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectBaseHotel(phase, hotel.id);
                          onNotify(`Set Phase ${phase} base to ${hotel.id} (${hotel.name})`);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-surface cursor-pointer ${
                          isBase
                            ? 'bg-[#0F1E28] text-white'
                            : 'border border-[#C5CAC1] bg-white text-[#0F1E28] hover:bg-[#F5F6F3]'
                        }`}
                      >
                        <CheckCircle size={14} weight={isBase ? 'fill' : 'regular'} aria-hidden="true" />
                        <span>{isBase ? `Active Phase ${phase} Base` : `Set Phase ${phase} Base`}</span>
                      </button>
                    )}
                  </div>

                  {hotel.inventoryNote && (
                    <p className="border-l-2 border-[#8A5E10] bg-[#F8F4EA] px-3 py-2 text-[13px] font-medium text-[#5C3F0A]">
                      Availability note: {hotel.inventoryNote}
                    </p>
                  )}

                  <div className="divide-y divide-[#ECEEE9] border-y border-[#ECEEE9]">
                    <div className="flex items-start gap-2.5 py-2">
                      <Car size={15} className="mt-0.5 shrink-0 text-[#4A5A66]" aria-hidden="true" />
                      <span>
                        <strong className="font-medium text-[#0F1E28]">Parking:</strong> {hotel.parkingText}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5 py-2">
                      <TShirt size={15} className="mt-0.5 shrink-0 text-[#4A5A66]" aria-hidden="true" />
                      <span>
                        <strong className="font-medium text-[#0F1E28]">Laundry:</strong> {hotel.laundryText}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5 py-2">
                      <Coffee size={15} className="mt-0.5 shrink-0 text-[#4A5A66]" aria-hidden="true" />
                      <span className="tabular-nums">
                        <strong className="font-medium text-[#0F1E28]">Breakfast buffet:</strong> {hotel.breakfastText}{' '}
                        {hotel.breakfastJpyPerAdult > 0 && !hotel.breakfastIncluded && (
                          <span className="font-semibold text-[#0F1E28]">
                            ({formatDualMoney(hotel.breakfastJpyPerAdult, currency)}/adult)
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-start gap-2">
                      <Bed size={15} className="mt-0.5 shrink-0 text-[#4A5A66]" aria-hidden="true" />
                      <span>
                        <strong className="font-medium text-[#0F1E28]">Strength:</strong> {hotel.pros}
                      </span>
                    </div>
                    <p className="pl-[23px] text-[#4A5A66]">
                      <strong className="font-medium text-[#2E3E49]">Trade-off:</strong> {hotel.cons}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[13px] font-medium text-[#0F1E28]">
                      Isolate drive route from {hotel.id}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {hotel.keyDestinations.map((dest) => {
                        const resolved = roadTimes[makeRoutePairKey(hotel.id, dest.poiId)];
                        const displayMins =
                          dest.mode === 'walk' || dest.mode === 'rail'
                            ? dest.minutes
                            : resolved?.minutes ?? dest.minutes;
                        const modeTag =
                          dest.mode === 'walk' ? ' walk' : dest.mode === 'rail' ? ' rail' : '';
                        return (
                          <button
                            key={dest.poiId}
                            type="button"
                            onClick={() =>
                              handleIsolateDestination(
                                hotel,
                                dest.poiId,
                                dest.label,
                                displayMins,
                                dest.mode
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#DCDFD9] bg-[#F5F6F3] px-2.5 py-1 text-[13px] text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#ECEEE9] hover:text-[#0F1E28] transition-surface cursor-pointer tabular-nums"
                          >
                            <NavigationArrow size={13} style={{ color: accentColor }} aria-hidden="true" />
                            <span>{dest.label}</span>
                            <span className="font-semibold text-[#0F1E28]">
                              {formatDuration(displayMins)}
                              {modeTag}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleCopyJapanese(hotel.japaneseName)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#DCDFD9] bg-white px-2.5 py-1 text-[13px] font-medium text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#F5F6F3] transition-surface cursor-pointer"
                    >
                      <Copy size={13} aria-hidden="true" />
                      <span>Copy JP name</span>
                    </button>
                    <a
                      href={buildGoogleMapsUrl(hotel.coords, hotel.japaneseName)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#DCDFD9] bg-white px-2.5 py-1 text-[13px] font-medium text-[#0E5A7A] hover:border-[#C5CAC1] hover:bg-[#F5F6F3] transition-surface"
                    >
                      <MapPin size={13} aria-hidden="true" />
                      <span>Open in Google Maps</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#DCDFD9] border-l-[3px] border-l-[#8A5E10] bg-white px-4 py-3.5">
        <div className="text-[13px] text-[#2E3E49] space-y-1.5">
          <div className="font-display text-[14px] font-semibold text-[#0F1E28]">
            Locked-In Bases: {topP1.name} ({topP1.id}) &amp; {topN2.name} ({topN2.id})
          </div>
          <p className="tabular-nums">
            Combined room total:{' '}
            <strong className="text-[#0F1E28]">{formatDualMoney(recommendedTotalJpy, currency)}</strong>{' '}
            for {totalNights} nights ({topP1.nights}N B&amp;B + {topN2.nights}N RO · verified Dec 6 official sites).
          </p>
          <p className="text-[#4A5A66]">
            {topP1.id} gives you a 1 King Ocean View room with daily breakfast included 3–4 min from Onna dinners &amp; 15 min from Busena; {topN2.id} gives you a 26 sqm Superior Twin 2 min from Jack&apos;s Steak House &amp; 8 min from OKA Airport.
          </p>
        </div>
      </div>

      <section aria-labelledby="phase1-heading" className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="phase1-heading" className="font-display text-[18px] font-semibold text-[#0F1E28] flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0E5A7A] shrink-0" aria-hidden="true" />
            <span>Phase 1 · North / Central</span>
          </h2>
          <span className="text-[13px] font-medium text-[#4A5A66] tabular-nums whitespace-nowrap">
            Dec 10–14 · 4 nights
          </span>
        </div>
        {renderHotelList(phase1Hotels, 1)}
      </section>

      <section aria-labelledby="phase2-heading" className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="phase2-heading" className="font-display text-[18px] font-semibold text-[#0F1E28] flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B84426] shrink-0" aria-hidden="true" />
            <span>Phase 2 · Naha City Base</span>
          </h2>
          <span className="text-[13px] font-medium text-[#4A5A66] tabular-nums whitespace-nowrap">
            Dec 14–23 · 9 nights
          </span>
        </div>
        {renderHotelList(phase2Hotels, 2)}
      </section>
    </div>
  );
}

export default HotelsTab;
