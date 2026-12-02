import { AirplaneTilt, Compass, ListBullets, MapTrifold } from '@phosphor-icons/react';
import type { Currency } from '../data/types';

interface HeaderProps {
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  mobileView: 'list' | 'map';
  onMobileViewChange: (view: 'list' | 'map') => void;
  onJumpToFlights: () => void;
}

export function Header({
  currency,
  onCurrencyChange,
  mobileView,
  onMobileViewChange,
  onJumpToFlights,
}: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-2.5 sm:px-4">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Compass size={20} weight="bold" className="shrink-0 text-[#0284C7]" aria-hidden="true" />
          <h1 className="font-display text-[17px] sm:text-[20px] font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Okinawa 2026
          </h1>
        </div>
        <button
          type="button"
          onClick={onJumpToFlights}
          className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-surface cursor-pointer tabular-nums"
          title="Jump to Scoot flight timeline"
        >
          <AirplaneTilt size={15} weight="bold" className="text-[#0284C7]" aria-hidden="true" />
          <span>TR834 Dec 10 (01:50) · TR835 Dec 21 (09:15)</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div
          role="group"
          aria-label="Currency toggle"
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
        >
          <button
            type="button"
            onClick={() => onCurrencyChange('SGD')}
            aria-pressed={currency === 'SGD'}
            className={`rounded-md px-2 sm:px-2.5 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
              currency === 'SGD'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            SGD $
          </button>
          <button
            type="button"
            onClick={() => onCurrencyChange('JPY')}
            aria-pressed={currency === 'JPY'}
            className={`rounded-md px-2 sm:px-2.5 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
              currency === 'JPY'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            JPY ¥
          </button>
        </div>

        <div
          role="group"
          aria-label="Mobile view switch"
          className="inline-flex lg:hidden rounded-lg border border-slate-200 bg-slate-100 p-0.5"
        >
          <button
            type="button"
            onClick={() => onMobileViewChange('list')}
            aria-pressed={mobileView === 'list'}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
              mobileView === 'list'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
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
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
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
