import { useState } from 'react';
import { CheckCircle, Clock, Copy, Leaf, MapPin, NavigationArrow, Sparkle } from '@phosphor-icons/react';
import { HOTELS } from '../data/hotels';
import { POIS } from '../data/pois';
import type { ActiveRoute, Area, POI } from '../data/types';
import {
  buildGoogleMapsUrl,
  estimateDriveMinutes,
  formatDuration,
  getCategoryColor,
} from '../utils/format';

interface FoodTeaTabProps {
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  visitedIds: string[];
  onToggleVisited: (poiId: string) => void;
  onShowRoute: (route: ActiveRoute, focusCoords?: [number, number], focusId?: string) => void;
  onNotify: (msg: string) => void;
}

export function FoodTeaTab({
  selectedPhase1Id,
  selectedPhase2Id,
  visitedIds,
  onToggleVisited,
  onShowRoute,
  onNotify,
}: FoodTeaTabProps) {
  const [subTab, setSubTab] = useState<'matcha' | 'food'>('matcha');
  const [areaFilter, setAreaFilter] = useState<'All' | Area>('All');

  const items = POIS.filter(
    (p) => p.category === subTab && (areaFilter === 'All' || p.area === areaFilter)
  );

  const getActiveBaseForPoi = (poi: POI) => {
    const baseId = poi.area === 'Naha' ? selectedPhase2Id : selectedPhase1Id;
    return HOTELS.find((h) => h.id === baseId) ?? HOTELS[0];
  };

  const handleSelectPoi = (poi: POI) => {
    const baseHotel = getActiveBaseForPoi(poi);
    const mins = estimateDriveMinutes(baseHotel.coords, poi.coords);
    onShowRoute(
      {
        kind: 'poi-focus',
        title: `${baseHotel.id} -> ${poi.name}`,
        subtitle: `${poi.area} · Est. ${formatDuration(mins)} from ${baseHotel.name}`,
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

  return (
    <div className="space-y-3.5">
      {/* Sub-tabs: Matcha Trail (8) | Okinawa Food (14) */}
      <div
        role="tablist"
        aria-label="Food and tea categories"
        className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'matcha'}
          onClick={() => setSubTab('matcha')}
          className={`rounded-lg py-1.5 text-[14px] font-semibold transition-surface cursor-pointer ${
            subTab === 'matcha' ? 'bg-white text-[#15803D] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Matcha Trail (8)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'food'}
          onClick={() => setSubTab('food')}
          className={`rounded-lg py-1.5 text-[14px] font-semibold transition-surface cursor-pointer ${
            subTab === 'food' ? 'bg-white text-[#DC2626] shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Okinawa Food (14)
        </button>
      </div>

      {/* Area filter */}
      <div
        role="group"
        aria-label="Area filter"
        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
      >
        {(['All', 'North', 'Central', 'Naha'] as const).map((area) => (
          <button
            key={area}
            type="button"
            onClick={() => setAreaFilter(area)}
            aria-pressed={areaFilter === area}
            className={`flex-1 rounded-md py-1 text-[13px] font-medium transition-surface cursor-pointer ${
              areaFilter === area
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {area}
          </button>
        ))}
      </div>

      {subTab === 'matcha' && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-[13px] text-slate-800">
          <div className="flex items-start gap-2">
            <Leaf size={17} weight="fill" className="mt-0.5 shrink-0 text-[#15803D]" aria-hidden="true" />
            <div>
              <strong className="font-semibold text-slate-900">Ceremonial Tea Tip:</strong> Kyoto
              flagships (Ippodo / Marukyu) do not have standalone Okinawa shops. Stock up on tins
              at <strong>LUPICIA</strong>, <strong>NIPPONCHA WORKS</strong>, and{' '}
              <strong>RYUBO B1F</strong>, and try Okinawa&apos;s signature{' '}
              <strong>Kokuto (Black Sugar) Matcha Lattes</strong>.
            </div>
          </div>
        </div>
      )}

      {/* Cards list */}
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {items.map((poi) => {
          const baseHotel = getActiveBaseForPoi(poi);
          const mins = estimateDriveMinutes(baseHotel.coords, poi.coords);
          const isVisited = visitedIds.includes(poi.id);

          return (
            <div key={poi.id} className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectPoi(poi)}
                  className="flex-1 text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-1.5 text-[13px] text-slate-600">
                    <span className="font-semibold" style={{ color: getCategoryColor(poi.category) }}>
                      {poi.area}
                    </span>
                    {poi.badge && (
                      <>
                        <span>·</span>
                        <span className="font-medium text-slate-900 inline-flex items-center gap-1">
                          {poi.badge === 'Must-Visit' && (
                            <Sparkle size={12} weight="fill" className="text-amber-600" aria-hidden="true" />
                          )}
                          {poi.badge}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-0.5 text-[14px] font-semibold text-slate-900 group-hover:text-[#0284C7] transition-surface">
                    {poi.indexNumber ? `${poi.indexNumber}. ` : ''}
                    {poi.name}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleVisited(poi.id)}
                  aria-pressed={isVisited}
                  aria-label={`Mark ${poi.name} as visited`}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium transition-surface cursor-pointer ${
                    isVisited
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <CheckCircle size={14} weight={isVisited ? 'fill' : 'regular'} aria-hidden="true" />
                  <span>{isVisited ? 'Visited' : 'Check'}</span>
                </button>
              </div>

              <p className="text-[13px] text-slate-700">{poi.description}</p>

              {poi.hours && (
                <div className="flex items-center gap-1.5 text-[13px] text-slate-600">
                  <Clock size={14} className="shrink-0 text-slate-500" aria-hidden="true" />
                  <span>{poi.hours}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => handleSelectPoi(poi)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[13px] font-medium text-slate-800 hover:bg-slate-100 transition-surface cursor-pointer tabular-nums"
                >
                  <NavigationArrow size={13} style={{ color: getCategoryColor(poi.category) }} aria-hidden="true" />
                  <span>
                    {formatDuration(mins)} from {baseHotel.id}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyJapanese(poi.japaneseName)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[13px] text-slate-700 hover:bg-slate-50 transition-surface cursor-pointer"
                >
                  <Copy size={13} aria-hidden="true" />
                  <span>Copy JP</span>
                </button>

                <a
                  href={buildGoogleMapsUrl(poi.coords, poi.japaneseName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[13px] text-[#0284C7] hover:bg-slate-50 transition-surface"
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
  );
}
