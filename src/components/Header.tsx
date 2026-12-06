import { AirplaneTilt, ListBullets, MapTrifold } from '@phosphor-icons/react';
import { HOTELS } from '../data/hotels';
import type { Currency } from '../data/types';

interface HeaderProps {
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  mobileView: 'list' | 'map';
  onMobileViewChange: (view: 'list' | 'map') => void;
  onJumpToFlights: () => void;
  selectedPhase1Id?: string;
  selectedPhase2Id?: string;
  onJumpToMatrix?: () => void;
}

export function Header({
  currency,
  onCurrencyChange,
  mobileView,
  onMobileViewChange,
  onJumpToFlights,
  selectedPhase1Id,
  selectedPhase2Id,
  onJumpToMatrix,
}: HeaderProps) {
  const p1Hotel = HOTELS.find((h) => h.id === selectedPhase1Id) ?? HOTELS.find((h) => h.phase === 1);
  const p2Hotel = HOTELS.find((h) => h.id === selectedPhase2Id) ?? HOTELS.find((h) => h.phase === 2);
  const p1Label = p1Hotel?.shortName ?? p1Hotel?.name ?? selectedPhase1Id;
  const p2Label = p2Hotel?.shortName ?? p2Hotel?.name ?? selectedPhase2Id;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#DCDFD9] bg-white px-3 sm:px-5">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <h1 className="font-display text-[22px] font-semibold tracking-tight text-[#0F1E28] whitespace-nowrap leading-none">
            Okinawa
          </h1>
          <span className="hidden sm:inline-block h-4 w-px bg-[#DCDFD9]" aria-hidden="true" />
          <span className="hidden sm:inline text-[13px] font-medium text-[#4A5A66] tabular-nums whitespace-nowrap">
            Dec 10–23, 2026
          </span>
        </div>

        <button
          type="button"
          onClick={onJumpToFlights}
          className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-[#DCDFD9] bg-[#FAFBF9] px-2.5 py-1 text-[13px] font-medium text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#F5F6F3] hover:text-[#0F1E28] transition-surface cursor-pointer tabular-nums whitespace-nowrap"
          title="Jump to Scoot flight timeline"
        >
          <AirplaneTilt size={14} weight="bold" className="text-[#0E5A7A] shrink-0" aria-hidden="true" />
          <span>TR834 · Dec 10 01:50 → TR835 · Dec 23 09:15</span>
        </button>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {selectedPhase1Id && selectedPhase2Id && onJumpToMatrix && (
          <button
            type="button"
            onClick={onJumpToMatrix}
            className="hidden xl:inline-flex items-center gap-2 rounded-md border border-[#DCDFD9] bg-white px-2.5 py-1 text-[13px] font-medium text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#F5F6F3] transition-surface cursor-pointer tabular-nums"
            title="Open cost & base hotel simulator"
          >
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#0E5A7A]" aria-hidden="true" />
              <span className="text-[#0F1E28] font-semibold">{p1Label}</span>
            </span>
            <span className="text-[#C5CAC1]" aria-hidden="true">/</span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#B84426]" aria-hidden="true" />
              <span className="text-[#0F1E28] font-semibold">{p2Label}</span>
            </span>
          </button>
        )}

        <div
          role="group"
          aria-label="Currency toggle"
          className="inline-flex rounded-lg border border-[#DCDFD9] bg-[#ECEEE9] p-0.5"
        >
          <button
            type="button"
            onClick={() => onCurrencyChange('SGD')}
            aria-pressed={currency === 'SGD'}
            className={`rounded-md px-2.5 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
              currency === 'SGD'
                ? 'bg-white text-[#0F1E28] shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
                : 'text-[#4A5A66] hover:text-[#0F1E28]'
            }`}
          >
            SGD $
          </button>
          <button
            type="button"
            onClick={() => onCurrencyChange('JPY')}
            aria-pressed={currency === 'JPY'}
            className={`rounded-md px-2.5 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
              currency === 'JPY'
                ? 'bg-white text-[#0F1E28] shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
                : 'text-[#4A5A66] hover:text-[#0F1E28]'
            }`}
          >
            JPY ¥
          </button>
        </div>

        <div
          role="group"
          aria-label="Mobile view switch"
          className="inline-flex lg:hidden rounded-lg border border-[#DCDFD9] bg-[#ECEEE9] p-0.5"
        >
          <button
            type="button"
            onClick={() => onMobileViewChange('list')}
            aria-pressed={mobileView === 'list'}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
              mobileView === 'list'
                ? 'bg-white text-[#0F1E28] shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
                : 'text-[#4A5A66] hover:text-[#0F1E28]'
            }`}
          >
            <ListBullets size={14} aria-hidden="true" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => onMobileViewChange('map')}
            aria-pressed={mobileView === 'map'}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
              mobileView === 'map'
                ? 'bg-white text-[#0F1E28] shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
                : 'text-[#4A5A66] hover:text-[#0F1E28]'
            }`}
          >
            <MapTrifold size={14} aria-hidden="true" />
            <span>Map</span>
          </button>
        </div>
      </div>
    </header>
  );
}
