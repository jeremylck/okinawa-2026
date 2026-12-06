import { useMemo } from 'react';
import { Car, CaretDown, Coffee, Minus, Plus } from '@phosphor-icons/react';
import { HOTELS } from '../data/hotels';
import { ITINERARY_DAYS } from '../data/itinerary';
import { POI_BY_ID } from '../data/pois';
import { CAR_RENTAL_OPTIONS } from '../data/rentals';
import type { Currency } from '../data/types';
import {
  estimateDriveMinutes,
  formatDualMoney,
  formatDuration,
  formatMoney,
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
  const phase1Hotels = HOTELS.filter((h) => h.phase === 1);
  const phase2Hotels = HOTELS.filter((h) => h.phase === 2);

  const h1 = HOTELS.find((h) => h.id === selectedPhase1Id) ?? phase1Hotels[0];
  const h2 = HOTELS.find((h) => h.id === selectedPhase2Id) ?? phase2Hotels[0];
  const car = CAR_RENTAL_OPTIONS.find((c) => c.id === selectedCarId) ?? CAR_RENTAL_OPTIONS[0];

  const maxP1Breakfast = h1.nights;
  const maxP2Breakfast = Math.max(0, h2.nights - 1);
  const effectiveP1Breakfast = Math.min(maxP1Breakfast, phase1BreakfastMornings);
  const effectiveP2Breakfast = Math.min(maxP2Breakfast, phase2BreakfastMornings);

  const hotelTotalJpy = h1.totalJpy + h2.totalJpy;
  const p1BreakfastJpy = h1.breakfastIncluded
    ? 0
    : h1.breakfastJpyPerAdult * 2 * effectiveP1Breakfast;
  const p2BreakfastJpy = h2.breakfastIncluded
    ? 0
    : h2.breakfastJpyPerAdult * 2 * effectiveP2Breakfast;
  const breakfastTotalJpy = p1BreakfastJpy + p2BreakfastJpy;

  const p1ParkingJpy =
    h1.parkingCapJpy !== undefined
      ? Math.min(h1.parkingJpyPerNight * h1.nights, h1.parkingCapJpy)
      : h1.parkingJpyPerNight * h1.nights;
  const p2ParkingJpy = h2.parkingJpyPerNight * car.nahaParkingNights;
  const parkingTotalJpy = p1ParkingJpy + p2ParkingJpy;

  const grandTotalJpy = hotelTotalJpy + breakfastTotalJpy + car.totalJpy + parkingTotalJpy;

  // Estimate total trip driving hours across Days 1–13 using active bases
  const totalTripDrivingMins = useMemo(() => {
    let mins = 0;
    ITINERARY_DAYS.forEach((day) => {
      if (day.day === 14) return;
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

  return (
    <div className="space-y-5">
      {/* Unified Cost Simulator Gallery Sheet */}
      <div className="rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
        {/* Section 1: Hotel & Car Selectors */}
        <div className="p-4 space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-[18px] font-semibold text-[#0F1E28]">
              Combo &amp; Cost Simulator
            </h2>
            <span className="text-[13px] font-medium text-[#4A5A66]">2 Adults</span>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            <label className="block space-y-1.5 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1E28]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#0E5A7A]" aria-hidden="true" />
                  <span>Phase 1 Hotel</span>
                </span>
                <span className="text-[12px] font-medium text-[#4A5A66] tabular-nums">
                  {h1.nights} nights · Dec 10–14
                </span>
              </div>
              <div className="relative flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#DCDFD9] bg-[#FAFBF9] px-3 transition-surface">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px]">
                  <span className="shrink-0 font-semibold text-[#0E5A7A]">{h1.id}</span>
                  <span className="truncate font-medium text-[#0F1E28]">{h1.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-[13px] tabular-nums">
                  <span className="text-[12px] text-[#4A5A66]">{h1.sqm}m²</span>
                  <span className="font-semibold text-[#0F1E28]">
                    {formatMoney(h1.totalJpy, currency)}
                  </span>
                  {phase1Hotels.length > 1 && (
                    <CaretDown size={14} weight="bold" aria-hidden="true" className="text-[#4A5A66]" />
                  )}
                </div>
                {phase1Hotels.length > 1 && (
                  <select
                    value={h1.id}
                    onChange={(e) => onSelectPhase1(e.target.value)}
                    aria-label="Phase 1 Hotel"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  >
                    {phase1Hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.id} · {h.name} · {h.sqm} sqm · {formatMoney(h.totalJpy, currency)}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </label>

            <label className="block space-y-1.5 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1E28]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#B84426]" aria-hidden="true" />
                  <span>Phase 2 Hotel</span>
                </span>
                <span className="text-[12px] font-medium text-[#4A5A66] tabular-nums">
                  {h2.nights} nights · Dec 14–23
                </span>
              </div>
              <div className="relative flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#DCDFD9] bg-[#FAFBF9] px-3 transition-surface">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px]">
                  <span className="shrink-0 font-semibold text-[#B84426]">{h2.id}</span>
                  <span className="truncate font-medium text-[#0F1E28]">{h2.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-[13px] tabular-nums">
                  <span className="text-[12px] text-[#4A5A66]">{h2.sqm}m²</span>
                  <span className="font-semibold text-[#0F1E28]">
                    {formatMoney(h2.totalJpy, currency)}
                  </span>
                  {phase2Hotels.length > 1 && (
                    <CaretDown size={14} weight="bold" aria-hidden="true" className="text-[#4A5A66]" />
                  )}
                </div>
                {phase2Hotels.length > 1 && (
                  <select
                    value={h2.id}
                    onChange={(e) => onSelectPhase2(e.target.value)}
                    aria-label="Phase 2 Hotel"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  >
                    {phase2Hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.id} · {h.name} · {h.sqm} sqm · {formatMoney(h.totalJpy, currency)}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </label>

            <label className="block space-y-1.5 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1E28]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#3B4D59]" aria-hidden="true" />
                  <span>Full-Trip Car Rental</span>
                </span>
                <span className="text-[12px] font-medium text-[#4A5A66] tabular-nums">
                  {car.reservationNumber ? `Dec 10–22 · Ref ${car.reservationNumber}` : 'Dec 10–22/23'}
                </span>
              </div>
              <div
                className={`relative flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#DCDFD9] bg-[#FAFBF9] px-3 transition-surface ${
                  CAR_RENTAL_OPTIONS.length > 1
                    ? 'hover:border-[#C5CAC1] hover:bg-white focus-within:border-[#0E5A7A] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0E5A7A]/20'
                    : ''
                }`}
              >
                <div className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#0F1E28]">
                  {car.label}
                </div>
                <div className="flex shrink-0 items-center gap-2 text-[13px] tabular-nums">
                  <span className="font-semibold text-[#0F1E28]">
                    {formatMoney(car.totalJpy, currency)}
                  </span>
                  {CAR_RENTAL_OPTIONS.length > 1 && (
                    <CaretDown size={14} weight="bold" aria-hidden="true" className="text-[#4A5A66]" />
                  )}
                </div>
                {CAR_RENTAL_OPTIONS.length > 1 && (
                  <select
                    value={car.id}
                    onChange={(e) => onSelectCar(e.target.value)}
                    aria-label="Full-Trip Car Rental"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  >
                    {CAR_RENTAL_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label} · {formatMoney(opt.totalJpy, currency)}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </label>
          </div>
        </div>

        {/* Section 2: Selected Car Spec Readout */}
        <div className="border-t border-[#ECEEE9] bg-[#FAFBF9] px-4 py-3 text-[13px] text-[#2E3E49]">
          <div className="flex items-start gap-2 font-semibold text-[#0F1E28] mb-2">
            <Car size={15} className="mt-0.5 text-[#0E5A7A] shrink-0" aria-hidden="true" />
            <span>{car.scheduleLabel}</span>
          </div>
          <div className="divide-y divide-[#ECEEE9]">
            <div className="py-1.5">
              <strong className="font-medium text-[#0F1E28]">Insurance:</strong> {car.insuranceSummary}
            </div>
            <div className="py-1.5">
              <strong className="font-medium text-[#0F1E28]">ETC:</strong> {car.etcSummary}
            </div>
            <div className="py-1.5">
              <strong className="font-medium text-[#0F1E28]">Handover:</strong> {car.dropoffSummary}
            </div>
            {car.paymentMethod && (
              <div className="pt-1.5">
                <strong className="font-medium text-[#0F1E28]">Payment:</strong> {car.paymentMethod}
              </div>
            )}
          </div>
        </div>

        {/* Section 3: À La Carte Breakfast Steppers */}
        <div className="border-t border-[#ECEEE9] p-4 space-y-3 text-[13px]">
          <div className="flex items-center gap-2 font-semibold text-[#0F1E28]">
            <Coffee size={15} className="text-[#8A5E10] shrink-0" aria-hidden="true" />
            <span>À La Carte Front-Desk Breakfast Mornings</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-medium text-[#0F1E28]">
                {h1.shortName ?? h1.name} · 0 to {maxP1Breakfast} mornings
              </div>
              <div className="text-[#4A5A66] tabular-nums">
                {h1.breakfastIncluded
                  ? 'Included in daily rate (¥0 extra)'
                  : h1.breakfastJpyPerAdult === 0
                  ? 'Free light pastries (¥0)'
                  : `${formatMoney(h1.breakfastJpyPerAdult * 2, currency)} / couple`}
              </div>
            </div>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease Phase 1 breakfast mornings"
                onClick={() => onChangePhase1Breakfast(Math.max(0, effectiveP1Breakfast - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C5CAC1] bg-white text-[#0F1E28] hover:bg-[#F5F6F3] transition-surface cursor-pointer"
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span className="w-5 text-center text-[14px] font-semibold text-[#0F1E28] tabular-nums">
                {effectiveP1Breakfast}
              </span>
              <button
                type="button"
                aria-label="Increase Phase 1 breakfast mornings"
                onClick={() =>
                  onChangePhase1Breakfast(Math.min(maxP1Breakfast, effectiveP1Breakfast + 1))
                }
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C5CAC1] bg-white text-[#0F1E28] hover:bg-[#F5F6F3] transition-surface cursor-pointer"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div>
              <div className="font-medium text-[#0F1E28]">
                {h2.shortName ?? h2.name} · 0 to {maxP2Breakfast} usable mornings
              </div>
              <div className="text-[#4A5A66] tabular-nums">
                {formatMoney(h2.breakfastJpyPerAdult * 2, currency)} / couple (Dec 23 5 AM excluded)
              </div>
            </div>
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease Phase 2 breakfast mornings"
                onClick={() => onChangePhase2Breakfast(Math.max(0, effectiveP2Breakfast - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C5CAC1] bg-white text-[#0F1E28] hover:bg-[#F5F6F3] transition-surface cursor-pointer"
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span className="w-5 text-center text-[14px] font-semibold text-[#0F1E28] tabular-nums">
                {effectiveP2Breakfast}
              </span>
              <button
                type="button"
                aria-label="Increase Phase 2 breakfast mornings"
                onClick={() =>
                  onChangePhase2Breakfast(Math.min(maxP2Breakfast, effectiveP2Breakfast + 1))
                }
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C5CAC1] bg-white text-[#0F1E28] hover:bg-[#F5F6F3] transition-surface cursor-pointer"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Section 4: Deep Kuroshio Ink Live Cost Ledger */}
        <div className="bg-[#0F1E28] p-4 text-[#F5F6F3] space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[13px] font-medium text-[#B7C4CE]">
              Combined Trip Total (13 nights)
            </span>
            <span className="font-display text-[22px] font-semibold text-white tabular-nums">
              {formatDualMoney(grandTotalJpy, currency)}
            </span>
          </div>
          <div className="divide-y divide-[#1E3342] text-[13px] tabular-nums">
            <div className="flex justify-between py-1.5">
              <span className="text-[#B7C4CE]">
                Hotels ({h1.shortName ?? h1.name} + {h2.shortName ?? h2.name})
              </span>
              <span className="font-medium text-white">{formatMoney(hotelTotalJpy, currency)}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[#B7C4CE]">
                {h1.breakfastIncluded
                  ? `À La Carte Breakfast (${h1.shortName ?? h1.name} incl. + ${effectiveP2Breakfast} Naha)`
                  : `À La Carte Breakfast (${effectiveP1Breakfast + effectiveP2Breakfast} mornings)`}
              </span>
              <span className="font-medium text-white">{formatMoney(breakfastTotalJpy, currency)}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[#B7C4CE]">{car.agency} Car Rental</span>
              <span className="font-medium text-white">{formatMoney(car.totalJpy, currency)}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[#B7C4CE]">
                {p1ParkingJpy > 0
                  ? `Parking (${h1.shortName ?? h1.name} ¥${p1ParkingJpy.toLocaleString()} + Naha ${car.nahaParkingNights}n)`
                  : `Naha Parking (${car.nahaParkingNights} nights @ ¥${h2.parkingJpyPerNight.toLocaleString()})`}
              </span>
              <span className="font-medium text-white">{formatMoney(parkingTotalJpy, currency)}</span>
            </div>
            <div className="flex justify-between pt-2 text-[#B7C4CE]">
              <span>Est. Total Trip Driving</span>
              <span className="font-semibold text-white">
                ~{formatDuration(totalTripDrivingMins)} ({car.skipsDepartureTaxi ? 'No OKA taxi needed' : '+Dec 23 6 AM taxi'})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmed Car Rental Voucher */}
      <div className="rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEEE9] px-4 py-3">
          <div className="flex items-center gap-2">
            <Car size={16} weight="fill" className="text-[#0E5A7A] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-[18px] font-semibold text-[#0F1E28]">
              Confirmed Car Rental
            </h2>
          </div>
          {car.reservationNumber && (
            <span className="inline-flex items-center rounded-md border border-[#DCDFD9] bg-[#FAFBF9] px-2.5 py-0.5 text-[12px] font-semibold text-[#0E5A7A] tabular-nums">
              Ref {car.reservationNumber}
            </span>
          )}
        </div>

        <div className="divide-y divide-[#ECEEE9] px-4 text-[13px] text-[#2E3E49]">
          {car.vehicleClass && (
            <div className="py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5C6B76]">
                Vehicle Class
              </div>
              <div className="mt-0.5 font-medium text-[#0F1E28]">{car.vehicleClass}</div>
            </div>
          )}
          {car.pickupLocation && (
            <div className="py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5C6B76]">
                Pick-Up · Thu Dec 10, 09:30
              </div>
              <div className="mt-0.5 font-medium text-[#0F1E28]">{car.pickupLocation}</div>
              {car.shuttleNote && (
                <div className="mt-1 text-[12px] text-[#4A5A66]">{car.shuttleNote}</div>
              )}
            </div>
          )}
          {car.dropoffLocation && (
            <div className="py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5C6B76]">
                Drop-Off · Tue Dec 22, 18:30
              </div>
              <div className="mt-0.5 font-medium text-[#0F1E28]">{car.dropoffLocation}</div>
            </div>
          )}
          {car.paymentMethod && (
            <div className="py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5C6B76]">
                Payment
              </div>
              <div className="mt-0.5 font-medium text-[#0F1E28]">{car.paymentMethod}</div>
            </div>
          )}
          {car.cancellationSummary && (
            <div className="py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5C6B76]">
                Cancellation &amp; Edits
              </div>
              <div className="mt-0.5 text-[12px] text-[#4A5A66]">{car.cancellationSummary}</div>
            </div>
          )}
        </div>

        {car.breakdown && (
          <div className="border-t border-[#DCDFD9] bg-[#FAFBF9] px-4 py-3 text-[13px] tabular-nums">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#5C6B76]">
              Itemized Rental Breakdown
            </div>
            <div className="divide-y divide-[#ECEEE9]">
              <div className="flex justify-between py-1">
                <span className="text-[#4A5A66]">Base Rental ({car.days} days)</span>
                <span className="font-medium text-[#0F1E28]">
                  {formatMoney(car.breakdown.baseJpy, currency)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#4A5A66]">One-Way Drop-Off (Asahibashi)</span>
                <span className="font-medium text-[#0F1E28]">
                  {formatMoney(car.breakdown.dropoffJpy, currency)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#4A5A66]">Collision Damage Waiver (CDW)</span>
                <span className="font-medium text-[#0F1E28]">
                  {formatMoney(car.breakdown.cdwJpy, currency)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#4A5A66]">RAP / NOC Waiver &amp; Tire Cover</span>
                <span className="font-medium text-[#0F1E28]">
                  {formatMoney(car.breakdown.rapJpy, currency)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#4A5A66]">ETC Card Rental</span>
                <span className="font-medium text-[#0F1E28]">
                  {formatMoney(car.breakdown.etcJpy, currency)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 font-semibold text-[#0F1E28]">
                <span>ORIX Total (tax incl.)</span>
                <span>{formatMoney(car.totalJpy, currency)}</span>
              </div>
              <div className="flex justify-between py-1 text-[#4A5A66]">
                <span>Est. Trip Parking</span>
                <span className="font-medium text-[#0F1E28]">
                  {formatMoney(parkingTotalJpy, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 font-semibold text-[#0E5A7A]">
                <span>All-In Car + Parking</span>
                <span>{formatMoney(car.totalJpy + parkingTotalJpy, currency)}</span>
              </div>
            </div>
          </div>
        )}

        <p className="border-t border-[#ECEEE9] bg-[#FAFBF9] px-4 py-2 text-[12px] text-[#4A5A66]">
          Parking includes {h1.shortName ?? h1.name} (¥{p1ParkingJpy.toLocaleString()} cap) +{' '}
          {h2.shortName ?? h2.name} (¥{h2.parkingJpyPerNight.toLocaleString()}/nt ×{' '}
          {car.nahaParkingNights}n; first-come lot or cheaper coin lots across the street).
        </p>
      </div>
    </div>
  );
}
