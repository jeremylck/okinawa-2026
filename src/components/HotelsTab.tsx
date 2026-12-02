import { useState } from 'react';
import {
  Bed,
  Car,
  CheckCircle,
  Coffee,
  Copy,
  MapPin,
  NavigationArrow,
  Sparkle,
  TShirt,
} from '@phosphor-icons/react';
import { HOTELS } from '../data/hotels';
import { POI_BY_ID } from '../data/pois';
import type { ActiveRoute, Currency, Hotel } from '../data/types';
import {
  buildGoogleMapsUrl,
  formatDualMoney,
  formatDuration,
  formatMoney,
  formatSqmRate,
} from '../utils/format';

interface HotelsTabProps {
  currency: Currency;
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  onSelectBaseHotel: (phase: 1 | 2, hotelId: string) => void;
  onShowRoute: (route: ActiveRoute, focusCoords?: [number, number], focusId?: string) => void;
  onNotify: (msg: string) => void;
}

export function HotelsTab({
  currency,
  selectedPhase1Id,
  selectedPhase2Id,
  onSelectBaseHotel,
  onShowRoute,
  onNotify,
}: HotelsTabProps) {
  const [expandedId, setExpandedId] = useState<string>('P5');

  const phase1Hotels = HOTELS.filter((h) => h.phase === 1);
  const phase2Hotels = HOTELS.filter((h) => h.phase === 2);

  const handleExpandHotel = (hotel: Hotel) => {
    setExpandedId(hotel.id);
    const stops = hotel.keyDestinations
      .map((d) => {
        const poi = POI_BY_ID[d.poiId];
        if (!poi) return null;
        return {
          id: poi.id,
          name: d.label,
          coords: poi.coords,
          minutes: d.minutes,
          color: hotel.phase === 1 ? '#0284C7' : '#EA580C',
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    onShowRoute(
      {
        kind: 'hotel-all',
        title: `${hotel.id} · ${hotel.name}`,
        subtitle: `Showing ${stops.length} key destination routes from ${hotel.locationLabel}`,
        originCoords: hotel.coords,
        originLabel: hotel.name,
        stops,
        color: hotel.phase === 1 ? '#0284C7' : '#EA580C',
        isSequential: false,
      },
      hotel.coords,
      hotel.id
    );
  };

  const handleIsolateDestination = (hotel: Hotel, poiId: string, label: string, minutes: number) => {
    const poi = POI_BY_ID[poiId];
    if (!poi) return;
    onShowRoute(
      {
        kind: 'hotel-single',
        title: `${hotel.id} -> ${label}`,
        subtitle: `Estimated travel time: ${formatDuration(minutes)}`,
        originCoords: hotel.coords,
        originLabel: hotel.name,
        stops: [
          {
            id: poi.id,
            name: label,
            coords: poi.coords,
            minutes,
            color: hotel.phase === 1 ? '#0284C7' : '#EA580C',
          },
        ],
        color: hotel.phase === 1 ? '#0284C7' : '#EA580C',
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
    const accentColor = phase === 1 ? '#0284C7' : '#EA580C';

    return (
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {list.map((hotel) => {
          const isExpanded = expandedId === hotel.id;
          const isBase = selectedId === hotel.id;

          return (
            <div key={hotel.id} className="p-3.5">
              <div className="flex items-start justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => handleExpandHotel(hotel)}
                  aria-expanded={isExpanded}
                  className="flex flex-1 items-start gap-2.5 text-left cursor-pointer"
                >
                  <span
                    className={`mt-0.5 inline-flex h-6 w-8 shrink-0 items-center justify-center rounded-md text-[13px] font-bold text-white tabular-nums ${
                      hotel.isTopPick ? 'ring-2 ring-amber-400' : ''
                    }`}
                    style={{ backgroundColor: accentColor }}
                  >
                    {hotel.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-slate-900 leading-snug">
                      {hotel.name}
                    </div>
                    <div className="mt-0.5 text-[13px] text-slate-600">
                      {hotel.locationLabel} · {hotel.sqm} sqm · ★ {hotel.rating.toFixed(1)}
                    </div>
                    {hotel.pickBadge && (
                      <div className="mt-0.5 text-[13px] font-medium text-amber-700">
                        {hotel.pickBadge}
                      </div>
                    )}
                  </div>
                </button>

                <div className="shrink-0 text-right tabular-nums">
                  <div className="text-[14px] font-bold text-slate-900">
                    {formatMoney(hotel.nightlyJpy, currency)}/nt
                  </div>
                  <div className="text-[13px] text-slate-600">
                    {formatMoney(hotel.totalJpy, currency)} ({hotel.nights}n)
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="mt-3 border-t border-slate-100 pt-3 space-y-2.5 text-[13px] text-slate-700">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-slate-900 tabular-nums">
                      {hotel.roomSummary} · {formatSqmRate(hotel.totalJpy, hotel.nights, hotel.sqm, currency)}/nt
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectBaseHotel(phase, hotel.id);
                        onNotify(`Set Phase ${phase} base to ${hotel.id} (${hotel.name})`);
                      }}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
                        isBase
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle size={14} weight={isBase ? 'fill' : 'regular'} aria-hidden="true" />
                      <span>{isBase ? `Active Phase ${phase} Base` : `Set Phase ${phase} Base`}</span>
                    </button>
                  </div>

                  {hotel.inventoryNote && (
                    <p className="text-[13px] font-medium text-amber-800 bg-amber-50/70 rounded-lg px-2.5 py-1.5 border border-amber-200/70">
                      Availability note: {hotel.inventoryNote}
                    </p>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-start gap-2">
                      <Car size={15} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span>
                        <strong className="font-medium text-slate-900">Parking:</strong> {hotel.parkingText}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <TShirt size={15} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span>
                        <strong className="font-medium text-slate-900">Laundry:</strong> {hotel.laundryText}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Coffee size={15} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span className="tabular-nums">
                        <strong className="font-medium text-slate-900">Breakfast buffet:</strong> {hotel.breakfastText}{' '}
                        {hotel.breakfastJpyPerAdult > 0 && !hotel.breakfastIncluded && (
                          <span className="font-semibold text-slate-900">
                            ({formatDualMoney(hotel.breakfastJpyPerAdult, currency)}/adult)
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Bed size={15} className="mt-0.5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span>
                        <strong className="font-medium text-slate-900">Pros:</strong> {hotel.pros}
                      </span>
                    </div>
                    <p className="pl-5 text-slate-600">
                      <strong className="font-medium text-slate-800">Cons:</strong> {hotel.cons}
                    </p>
                  </div>

                  <div className="pt-1">
                    <div className="mb-1.5 text-[13px] font-medium text-slate-900">
                      Click a destination to isolate route:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {hotel.keyDestinations.map((dest) => (
                        <button
                          key={dest.poiId}
                          type="button"
                          onClick={() =>
                            handleIsolateDestination(hotel, dest.poiId, dest.label, dest.minutes)
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[13px] text-slate-800 hover:border-slate-300 hover:bg-slate-100 transition-surface cursor-pointer tabular-nums"
                        >
                          <NavigationArrow size={13} style={{ color: accentColor }} aria-hidden="true" />
                          <span>{dest.label}</span>
                          <span className="font-semibold text-slate-900">
                            {formatDuration(dest.minutes)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopyJapanese(hotel.japaneseName)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-surface cursor-pointer"
                    >
                      <Copy size={13} aria-hidden="true" />
                      <span>Copy JP Name</span>
                    </button>
                    <a
                      href={buildGoogleMapsUrl(hotel.coords, hotel.japaneseName)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[13px] font-medium text-[#0284C7] hover:bg-slate-50 transition-surface"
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
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-300/80 bg-amber-50/70 p-3.5">
        <div className="flex items-start gap-2.5">
          <Sparkle size={18} weight="fill" className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
          <div className="text-[13px] text-slate-800 space-y-1">
            <div className="text-[14px] font-semibold text-slate-900">
              Top Recommended Pairing: Kafuu Resort (P5) + THE NEST Naha (N2)
            </div>
            <p className="tabular-nums">
              Official Room-Only total: <strong>{formatDualMoney(95060 + 101688, currency)}</strong>{' '}
              for 11 nights (70 sqm condo suite + 26 sqm Superior Twin).
            </p>
            <p className="text-slate-700">
              Budget &amp; breakfast runner-up: <strong>REF Arena (P4) + THE NEST Naha (N2)</strong>{' '}
              saves {formatMoney(95060 - 71800, currency)} with Vessel&apos;s ¥2,000/adult buffet.
            </p>
          </div>
        </div>
      </div>

      <section aria-labelledby="phase1-heading" className="space-y-2">
        <div className="flex items-baseline justify-between">
          <h2 id="phase1-heading" className="font-display text-[17px] font-semibold text-[#0284C7]">
            Phase 1: North / Central (Dec 10 to 14 · 4 nts)
          </h2>
        </div>
        {renderHotelList(phase1Hotels, 1)}
      </section>

      <section aria-labelledby="phase2-heading" className="space-y-2">
        <div className="flex items-baseline justify-between">
          <h2 id="phase2-heading" className="font-display text-[17px] font-semibold text-[#EA580C]">
            Phase 2: Naha City Base (Dec 14 to 21 · 7 nts)
          </h2>
        </div>
        {renderHotelList(phase2Hotels, 2)}
      </section>
    </div>
  );
}
