import type { RefObject } from 'react';
import { AirplaneTilt } from '../icons';
import type { FlightInfo } from '../../data/types';

interface FlightSummaryCardProps {
  flights: FlightInfo[];
  flightCardRef?: RefObject<HTMLDivElement | null>;
}

export function FlightSummaryCard({ flights, flightCardRef }: FlightSummaryCardProps) {
  return (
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
        {flights.map((f) => (
          <div key={f.flightNumber} className="py-2.5 space-y-0.5 tabular-nums">
            <div className="flex items-center justify-between gap-2 font-semibold text-[#0F1E28]">
              <span>
                {f.sector} · {f.flightNumber}
              </span>
              <span className="text-[#0E5A7A]">
                {f.departTime} → {f.arriveTime}
              </span>
            </div>
            <div className="text-[#4A5A66]">{f.prep}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
