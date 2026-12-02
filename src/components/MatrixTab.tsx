import { useMemo, useState } from 'react';
import { Car, Coffee, Minus, Plus, Trophy } from '@phosphor-icons/react';
import { HOTELS } from '../data/hotels';
import { ITINERARY_DAYS } from '../data/itinerary';
import { POI_BY_ID } from '../data/pois';
import { CAR_RENTAL_OPTIONS } from '../data/rentals';
import type { Currency } from '../data/types';
import {
  SGD_TO_JPY,
  estimateDriveMinutes,
  formatDualMoney,
  formatDuration,
  formatMoney,
  formatSqmRate,
} from '../utils/format';

interface MatrixTabProps {
  currency: Currency;
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  onSelectPhase1: (id: string) => void;
  onSelectPhase2: (id: string) => void;
  selectedCarId: string;
  onSelectCar: (id: string) => void;
  phase1BreakfastMornings: number;
  phase2BreakfastMornings: number;
  onChangePhase1Breakfast: (n: number) => void;
  onChangePhase2Breakfast: (n: number) => void;
}

export function MatrixTab({
  currency,
  selectedPhase1Id,
  selectedPhase2Id,
  onSelectPhase1,
  onSelectPhase2,
  selectedCarId,
  onSelectCar,
  phase1BreakfastMornings,
  phase2BreakfastMornings,
  onChangePhase1Breakfast,
  onChangePhase2Breakfast,
}: MatrixTabProps) {
  const [sortBy, setSortBy] = useState<'value' | 'price' | 'size'>('value');

  const phase1Hotels = HOTELS.filter((h) => h.phase === 1);
  const phase2Hotels = HOTELS.filter((h) => h.phase === 2);

  const h1 = HOTELS.find((h) => h.id === selectedPhase1Id) ?? phase1Hotels[0];
  const h2 = HOTELS.find((h) => h.id === selectedPhase2Id) ?? phase2Hotels[0];
  const car = CAR_RENTAL_OPTIONS.find((c) => c.id === selectedCarId) ?? CAR_RENTAL_OPTIONS[0];

  const hotelTotalJpy = h1.totalJpy + h2.totalJpy;
  const p1BreakfastJpy = h1.breakfastIncluded
    ? 0
    : h1.breakfastJpyPerAdult * 2 * phase1BreakfastMornings;
  const p2BreakfastJpy = h2.breakfastIncluded
    ? 0
    : h2.breakfastJpyPerAdult * 2 * phase2BreakfastMornings;
  const breakfastTotalJpy = p1BreakfastJpy + p2BreakfastJpy;

  const parkingTotalJpy =
    h1.parkingJpyPerNight * h1.nights + h2.parkingJpyPerNight * car.nahaParkingNights;

  const grandTotalJpy = hotelTotalJpy + breakfastTotalJpy + car.totalJpy + parkingTotalJpy;

  // Estimate total trip driving hours across Days 1–11 using active bases
  const totalTripDrivingMins = useMemo(() => {
    let mins = 0;
    ITINERARY_DAYS.forEach((day) => {
      if (day.day === 12) return;
      const base = day.phase === 1 ? h1 : h2;
      let prev = base.coords;
      day.poiIds.forEach((id) => {
        const poi = POI_BY_ID[id];
        if (!poi) return;
        mins += estimateDriveMinutes(prev, poi.coords);
        prev = poi.coords;
      });
      mins += estimateDriveMinutes(prev, base.coords);
    });
    return mins;
  }, [h1, h2]);

  const sortedHotels = useMemo(() => {
    const copy = [...HOTELS];
    copy.sort((a, b) => {
      if (sortBy === 'price') return a.nightlyJpy - b.nightlyJpy;
      if (sortBy === 'size') return b.sqm - a.sqm;
      return a.nightlyJpy / a.sqm - b.nightlyJpy / b.sqm;
    });
    return copy;
  }, [sortBy]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3.5">
        <h2 className="font-display text-[17px] font-semibold text-slate-900">
          Combo &amp; Cost Simulator (2 Adults)
        </h2>

        {/* Hotel Selectors */}
        <div className="grid grid-cols-1 gap-2.5">
          <label className="block space-y-1 text-[13px]">
            <span className="font-medium text-[#0284C7]">Phase 1 Hotel (4 Nights: Dec 10 to 14)</span>
            <select
              value={h1.id}
              onChange={(e) => onSelectPhase1(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-[13px] font-medium text-slate-900"
            >
              {phase1Hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.id} · {h.name} ({h.sqm} sqm · {formatMoney(h.totalJpy, currency)})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-[13px]">
            <span className="font-medium text-[#EA580C]">Phase 2 Hotel (7 Nights: Dec 14 to 21)</span>
            <select
              value={h2.id}
              onChange={(e) => onSelectPhase2(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-[13px] font-medium text-slate-900"
            >
              {phase2Hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.id} · {h.name} ({h.sqm} sqm · {formatMoney(h.totalJpy, currency)})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-[13px]">
            <span className="font-medium text-slate-800">
              Full-Trip Car Rental (Dec 10 to Dec 20/21)
            </span>
            <select
              value={car.id}
              onChange={(e) => onSelectCar(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-[13px] font-medium text-slate-900"
            >
              {CAR_RENTAL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} ({formatMoney(opt.totalJpy, currency)})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Selected Car Details */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[13px] text-slate-700 space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
            <Car size={15} className="text-[#0284C7]" aria-hidden="true" />
            <span>{car.scheduleLabel}</span>
          </div>
          <div>
            <strong>Insurance:</strong> {car.insuranceSummary}
          </div>
          <div>
            <strong>ETC:</strong> {car.etcSummary}
          </div>
          <div>
            <strong>Handover:</strong> {car.dropoffSummary}
          </div>
        </div>

        {/* À La Carte Breakfast Steppers */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-2 text-[13px]">
          <div className="flex items-center gap-1.5 font-semibold text-slate-900">
            <Coffee size={15} className="text-amber-700" aria-hidden="true" />
            <span>À La Carte Front-Desk Breakfast Buffet Mornings</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-medium text-slate-900">Phase 1 ({h1.id}) · 0 to 4 mornings</div>
              <div className="text-slate-600 tabular-nums">
                {h1.breakfastIncluded
                  ? 'Included in Emerald Suite'
                  : h1.breakfastJpyPerAdult === 0
                  ? 'Free light pastries (¥0)'
                  : `${formatMoney(h1.breakfastJpyPerAdult * 2, currency)} / couple`}
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease Phase 1 breakfast mornings"
                onClick={() => onChangePhase1Breakfast(Math.max(0, phase1BreakfastMornings - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span className="w-5 text-center font-semibold text-slate-900 tabular-nums">
                {phase1BreakfastMornings}
              </span>
              <button
                type="button"
                aria-label="Increase Phase 1 breakfast mornings"
                onClick={() => onChangePhase1Breakfast(Math.min(4, phase1BreakfastMornings + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-medium text-slate-900">
                Phase 2 ({h2.id}) · 0 to 6 usable mornings
              </div>
              <div className="text-slate-600 tabular-nums">
                {formatMoney(h2.breakfastJpyPerAdult * 2, currency)} / couple (Dec 21 5 AM excluded)
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease Phase 2 breakfast mornings"
                onClick={() => onChangePhase2Breakfast(Math.max(0, phase2BreakfastMornings - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span className="w-5 text-center font-semibold text-slate-900 tabular-nums">
                {phase2BreakfastMornings}
              </span>
              <button
                type="button"
                aria-label="Increase Phase 2 breakfast mornings"
                onClick={() => onChangePhase2Breakfast(Math.min(6, phase2BreakfastMornings + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Cost Breakdown */}
        <div className="rounded-xl border border-slate-900 bg-slate-900 p-3.5 text-white space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] text-slate-300">Combined Trip Total (11 nts)</span>
            <span className="font-display text-[20px] font-bold tabular-nums">
              {formatDualMoney(grandTotalJpy, currency)}
            </span>
          </div>
          <div className="divide-y divide-slate-800 text-[13px] tabular-nums">
            <div className="flex justify-between py-1">
              <span className="text-slate-300">
                Hotels ({h1.id} + {h2.id})
              </span>
              <span>{formatMoney(hotelTotalJpy, currency)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-300">
                À La Carte Breakfast ({phase1BreakfastMornings + phase2BreakfastMornings} mornings)
              </span>
              <span>{formatMoney(breakfastTotalJpy, currency)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-300">{car.agency} Car Rental</span>
              <span>{formatMoney(car.totalJpy, currency)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-300">
                Naha Parking ({car.nahaParkingNights} nights @ ¥{h2.parkingJpyPerNight.toLocaleString()})
              </span>
              <span>{formatMoney(parkingTotalJpy, currency)}</span>
            </div>
            <div className="flex justify-between pt-1.5 text-slate-300">
              <span>Est. Total Trip Driving</span>
              <span className="font-semibold text-white">
                ~{formatDuration(totalTripDrivingMins)} ({car.skipsDec21Taxi ? 'No OKA taxi needed' : '+Dec 21 6 AM taxi'})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Room Size vs. Price ($/sqm) & Breakfast Value Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Trophy size={16} weight="fill" className="text-amber-600" aria-hidden="true" />
            <h3 className="font-display text-[17px] font-semibold text-slate-900">
              Room Size vs. Price Value Matrix
            </h3>
          </div>
          <div
            role="group"
            aria-label="Sort hotel matrix"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[13px]"
          >
            {(
              [
                { id: 'value', label: '$/sqm' },
                { id: 'price', label: 'Nightly' },
                { id: 'size', label: 'Size' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                aria-pressed={sortBy === s.id}
                className={`rounded-md px-2 py-0.5 font-medium cursor-pointer ${
                  sortBy === s.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px] tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-1 font-semibold">Hotel</th>
                <th className="py-2 px-1 font-semibold text-right">Size</th>
                <th className="py-2 px-1 font-semibold text-right">Nightly</th>
                <th className="py-2 px-1 font-semibold text-right">Per sqm</th>
                <th className="py-2 pl-1 font-semibold text-right">Buffet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedHotels.map((hotel) => {
                const isSelected = hotel.id === h1.id || hotel.id === h2.id;
                const phaseBg = hotel.phase === 1 ? '#0284C7' : '#EA580C';
                return (
                  <tr
                    key={hotel.id}
                    className={isSelected ? 'bg-amber-50/60 font-medium' : 'hover:bg-slate-50'}
                  >
                    <td className="py-2 pr-1">
                      <div className="flex items-center gap-1">
                        <span
                          className="inline-flex h-5 w-6 shrink-0 items-center justify-center rounded text-[12px] font-bold text-white"
                          style={{ backgroundColor: phaseBg }}
                        >
                          {hotel.id}
                        </span>
                        <span className="text-slate-900 truncate max-w-[96px] sm:max-w-[112px]" title={hotel.name}>
                          {hotel.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-1 text-right text-slate-700 whitespace-nowrap">{hotel.sqm}m²</td>
                    <td className="py-2 px-1 text-right text-slate-900 whitespace-nowrap">
                      {formatMoney(hotel.nightlyJpy, currency)}
                    </td>
                    <td className="py-2 px-1 text-right font-semibold text-slate-900 whitespace-nowrap">
                      {formatSqmRate(hotel.totalJpy, hotel.nights, hotel.sqm, currency)}
                    </td>
                    <td className="py-2 pl-1 text-right text-slate-700 whitespace-nowrap">
                      {hotel.breakfastJpyPerAdult === 0
                        ? 'Light ¥0'
                        : hotel.breakfastIncluded
                        ? 'Incl.'
                        : currency === 'SGD'
                        ? `SGD ${(hotel.breakfastJpyPerAdult / SGD_TO_JPY).toFixed(0)}`
                        : `¥${hotel.breakfastJpyPerAdult.toLocaleString()}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
