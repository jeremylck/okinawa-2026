import { useRef, useState, type KeyboardEvent } from 'react';
import { CheckCircle, Clock, Copy, Leaf, MapPin, NavigationArrow } from './icons';
import { HOTELS } from '../data/hotels';
import { POIS } from '../data/pois';
import type { ActiveRoute, Area, POI, ResolvedRoadTime } from '../data/types';
import {
  buildGoogleMapsUrl,
  estimateDriveMinutes,
  formatDuration,
  getCategoryColor,
} from '../utils/format';
import { makeRoutePairKey } from '../utils/routing';

interface FoodTeaTabProps {
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  roadTimes: Record<string, ResolvedRoadTime>;
  visitedIds: string[];
  onToggleVisited: (poiId: string) => void;
  onShowRoute: (route: ActiveRoute, focusCoords?: [number, number], focusId?: string) => void;
  onNotify: (msg: string) => void;
}

const FOOD_SUBTABS = ['matcha', 'food'] as const;

export function FoodTeaTab({
  selectedPhase1Id,
  selectedPhase2Id,
  roadTimes,
  visitedIds,
  onToggleVisited,
  onShowRoute,
  onNotify,
}: FoodTeaTabProps) {
  const [subTab, setSubTab] = useState<'matcha' | 'food'>('matcha');
  const [areaFilter, setAreaFilter] = useState<'All' | Area>('All');
  const tabRefs = useRef<Record<'matcha' | 'food', HTMLButtonElement | null>>({
    matcha: null,
    food: null,
  });

  const matchaCount = POIS.filter((p) => p.category === 'matcha').length;
  const foodCount = POIS.filter((p) => p.category === 'food').length;

  const items = POIS.filter(
    (p) => p.category === subTab && (areaFilter === 'All' || p.area === areaFilter)
  );

  const getActiveBaseForPoi = (poi: POI) => {
    const baseId = poi.area === 'Naha' ? selectedPhase2Id : selectedPhase1Id;
    return HOTELS.find((h) => h.id === baseId) ?? HOTELS[0];
  };

  const handleSelectPoi = (poi: POI) => {
    const baseHotel = getActiveBaseForPoi(poi);
    const resolved = roadTimes[makeRoutePairKey(baseHotel.id, poi.id)];
    const mins = resolved?.minutes ?? estimateDriveMinutes(baseHotel.coords, poi.coords);
    onShowRoute(
      {
        kind: 'poi-focus',
        title: `${baseHotel.shortName ?? baseHotel.name} → ${poi.name}`,
        subtitle: `${poi.area} · Est. ${formatDuration(mins)} from ${baseHotel.name}`,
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

  const handleCopyJapanese = (jp: string) => {
    navigator.clipboard?.writeText(jp).then(
      () => onNotify(`Copied for car GPS: ${jp}`),
      () => onNotify(`Car GPS name: ${jp}`)
    );
  };

  const handleSubTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    current: 'matcha' | 'food'
  ) => {
    const idx = FOOD_SUBTABS.indexOf(current);
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % FOOD_SUBTABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + FOOD_SUBTABS.length) % FOOD_SUBTABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = FOOD_SUBTABS.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = FOOD_SUBTABS[nextIdx];
    setSubTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  return (
    <div className="space-y-4">
      {/* Primary Sub-tabs: Matcha Trail & Okinawa Food */}
      <div
        role="tablist"
        aria-label="Food and tea categories"
        className="grid grid-cols-2 rounded-lg border border-[#DCDFD9] bg-[#ECEEE9] p-1"
      >
        <button
          ref={(el) => {
            tabRefs.current.matcha = el;
          }}
          id="food-tab-matcha"
          type="button"
          role="tab"
          aria-selected={subTab === 'matcha'}
          aria-controls="food-tabpanel"
          tabIndex={subTab === 'matcha' ? 0 : -1}
          onClick={() => setSubTab('matcha')}
          onKeyDown={(e) => handleSubTabKeyDown(e, 'matcha')}
          className={`rounded-md py-1.5 text-[14px] font-semibold transition-surface cursor-pointer ${
            subTab === 'matcha'
              ? 'bg-white text-[#265C42] shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
              : 'text-[#4A5A66] hover:text-[#0F1E28]'
          }`}
        >
          Matcha Trail ({matchaCount})
        </button>
        <button
          ref={(el) => {
            tabRefs.current.food = el;
          }}
          id="food-tab-food"
          type="button"
          role="tab"
          aria-selected={subTab === 'food'}
          aria-controls="food-tabpanel"
          tabIndex={subTab === 'food' ? 0 : -1}
          onClick={() => setSubTab('food')}
          onKeyDown={(e) => handleSubTabKeyDown(e, 'food')}
          className={`rounded-md py-1.5 text-[14px] font-semibold transition-surface cursor-pointer ${
            subTab === 'food'
              ? 'bg-white text-[#A83232] shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
              : 'text-[#4A5A66] hover:text-[#0F1E28]'
          }`}
        >
          Okinawa Food ({foodCount})
        </button>
      </div>

      {/* Secondary Area filter: clean underline bar */}
      <div
        role="group"
        aria-label="Area filter"
        className="grid grid-cols-4 border-b border-[#DCDFD9]"
      >
        {(['All', 'North', 'Central', 'Naha'] as const).map((area) => {
          const active = areaFilter === area;
          return (
            <button
              key={area}
              type="button"
              onClick={() => setAreaFilter(area)}
              aria-pressed={active}
              className={`border-b-2 py-2 text-[13px] transition-surface cursor-pointer ${
                active
                  ? 'border-[#0F1E28] font-semibold text-[#0F1E28]'
                  : 'border-transparent font-medium text-[#4A5A66] hover:text-[#0F1E28]'
              }`}
            >
              {area}
            </button>
          );
        })}
      </div>

      <div
        id="food-tabpanel"
        role="tabpanel"
        aria-labelledby={subTab === 'matcha' ? 'food-tab-matcha' : 'food-tab-food'}
        className="space-y-4"
      >
        {subTab === 'matcha' && (
          <div className="rounded-lg border border-[#DCDFD9] border-l-[3px] border-l-[#265C42] bg-white px-3.5 py-3 text-[13px] text-[#2E3E49]">
            <div className="flex items-start gap-2.5">
              <Leaf size={16} weight="fill" className="mt-0.5 shrink-0 text-[#265C42]" aria-hidden="true" />
              <div>
                <strong className="font-semibold text-[#0F1E28]">Ceremonial Tea Tip:</strong> Kyoto
                flagships (Ippodo / Marukyu) do not have standalone Okinawa shops. Stock up on tins
                at <strong className="font-medium text-[#0F1E28]">LUPICIA</strong>,{' '}
                <strong className="font-medium text-[#0F1E28]">NIPPONCHA WORKS</strong>, and{' '}
                <strong className="font-medium text-[#0F1E28]">RYUBO B1F</strong>, and try
                Okinawa&apos;s signature{' '}
                <strong className="font-medium text-[#0F1E28]">Kokuto (Black Sugar) Matcha Lattes</strong>.
              </div>
            </div>
          </div>
        )}

        {/* Curated Index Ledger */}
        <div className="divide-y divide-[#DCDFD9] rounded-lg border border-[#DCDFD9] bg-white overflow-hidden">
          {items.map((poi) => {
            const baseHotel = getActiveBaseForPoi(poi);
            const resolved = roadTimes[makeRoutePairKey(baseHotel.id, poi.id)];
            const mins = resolved?.minutes ?? estimateDriveMinutes(baseHotel.coords, poi.coords);
            const isVisited = visitedIds.includes(poi.id);
            const catColor = getCategoryColor(poi.category);

            return (
              <div key={poi.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectPoi(poi)}
                    className="flex-1 text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 text-[13px] text-[#4A5A66]">
                      <span className="font-semibold" style={{ color: catColor }}>
                        {poi.area}
                      </span>
                      {poi.badge && (
                        <>
                          <span className="text-[#C5CAC1]" aria-hidden="true">
                            ·
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              poi.badge === 'Must-Visit' ? 'text-[#8A5E10]' : 'text-[#2E3E49]'
                            }`}
                          >
                            {poi.badge === 'Must-Visit' && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#C59638]" aria-hidden="true" />
                            )}
                            <span>{poi.badge}</span>
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-0.5 text-[14px] font-semibold text-[#0F1E28] group-hover:text-[#0E5A7A] transition-surface">
                      {poi.indexNumber ? (
                        <span className="font-display mr-1.5 tabular-nums text-[#4A5A66]">
                          {String(poi.indexNumber).padStart(2, '0')}
                        </span>
                      ) : null}
                      {poi.name}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleVisited(poi.id)}
                    aria-pressed={isVisited}
                    aria-label={`Mark ${poi.name} as visited`}
                    className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
                      isVisited
                        ? 'bg-[#265C42] text-white'
                        : 'border border-[#DCDFD9] bg-white text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#F5F6F3]'
                    }`}
                  >
                    <CheckCircle size={14} weight={isVisited ? 'fill' : 'regular'} aria-hidden="true" />
                    <span>{isVisited ? 'Visited' : 'Mark'}</span>
                  </button>
                </div>

                <p className="text-[13px] text-[#2E3E49]">{poi.description}</p>

                {poi.hours && (
                  <div className="flex items-center gap-1.5 text-[13px] text-[#4A5A66]">
                    <Clock size={14} className="shrink-0 text-[#4A5A66]" aria-hidden="true" />
                    <span>{poi.hours}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleSelectPoi(poi)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#DCDFD9] bg-[#F5F6F3] px-2.5 py-1 text-[13px] font-medium text-[#0F1E28] hover:border-[#C5CAC1] hover:bg-[#ECEEE9] transition-surface cursor-pointer tabular-nums"
                  >
                    <NavigationArrow size={13} style={{ color: catColor }} aria-hidden="true" />
                    <span>
                      {formatDuration(mins)} from {baseHotel.shortName ?? baseHotel.name}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyJapanese(poi.japaneseName)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#DCDFD9] bg-white px-2.5 py-1 text-[13px] font-medium text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#F5F6F3] transition-surface cursor-pointer"
                  >
                    <Copy size={13} aria-hidden="true" />
                    <span>Copy JP</span>
                  </button>

                  <a
                    href={buildGoogleMapsUrl(poi.coords, poi.japaneseName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-[#DCDFD9] bg-white px-2.5 py-1 text-[13px] font-medium text-[#0E5A7A] hover:border-[#C5CAC1] hover:bg-[#F5F6F3] transition-surface"
                  >
                    <MapPin size={13} aria-hidden="true" />
                    <span>Maps</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default FoodTeaTab;
