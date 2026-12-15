import type { RefObject } from 'react';
import { ArrowCounterClockwise, Car, CaretDown, Path, X } from '../icons';
import type { ActiveRoute } from '../../data/types';
import { formatDuration } from '../../utils/format';

export type RouteSelection =
  | null
  | { kind: 'origin' }
  | { kind: 'leg'; legIndex: number }
  | { kind: 'stop'; stopIndex: number };

export interface RouteLegDisplay {
  durationMinutes: number;
  distanceKm?: number;
  isRoadVerified: boolean;
}

interface RouteDrawerCardProps {
  cardRef: RefObject<HTMLDivElement | null>;
  activeRoute: ActiveRoute;
  routeMeta: {
    loading: boolean;
    summaryOverride: string | null;
  };
  legsDisplay: RouteLegDisplay[];
  isExpanded: boolean;
  onToggleExpanded: () => void;
  selection: RouteSelection;
  onSelect: (next: RouteSelection) => void;
  onClearRoute: () => void;
  isDayScoped: boolean;
  canToggleDayScope: boolean;
  onToggleDayScope: () => void;
}

function getSelectionBadgeLabel(selection: RouteSelection, activeRoute: ActiveRoute): string | null {
  if (!selection) return null;
  if (selection.kind === 'origin') return 'Start';
  if (selection.kind === 'leg') {
    const step = activeRoute.stops[selection.legIndex]?.stepNumber ?? selection.legIndex + 1;
    return `Leg ${step}`;
  }
  const step = activeRoute.stops[selection.stopIndex]?.stepNumber ?? selection.stopIndex + 1;
  return `Stop ${step}`;
}

export function RouteDrawerCard({
  cardRef,
  activeRoute,
  routeMeta,
  legsDisplay,
  isExpanded,
  onToggleExpanded,
  selection,
  onSelect,
  onClearRoute,
  isDayScoped,
  canToggleDayScope,
  onToggleDayScope,
}: RouteDrawerCardProps) {
  const isExpandable = activeRoute.isSequential && activeRoute.stops.length > 0;
  const summaryText = routeMeta.loading
    ? `${activeRoute.subtitle} · Fetching road route...`
    : routeMeta.summaryOverride ?? activeRoute.subtitle;
  const focusBadge = isExpandable ? getSelectionBadgeLabel(selection, activeRoute) : null;

  return (
    <div
      ref={cardRef}
      className={`pointer-events-auto absolute bottom-4 left-3.5 z-[450] max-w-[calc(100%-4.75rem)] ${
        isExpandable && isExpanded ? 'w-[calc(100%-4.75rem)] sm:w-[310px]' : 'sm:max-w-sm'
      } rounded-lg border border-[#DCDFD9] bg-white/95 shadow-[0_8px_24px_rgba(15,30,40,0.12)] backdrop-blur-md overflow-hidden`}
      style={{ borderLeftWidth: '3px', borderLeftColor: activeRoute.color }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 px-3.5 py-2.5">
        {isExpandable ? (
          <button
            type="button"
            onClick={onToggleExpanded}
            aria-expanded={isExpanded}
            aria-controls="active-route-drawer-body"
            className="min-w-0 flex-1 text-left cursor-pointer group rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A7A]"
          >
            <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#0F1E28]">
              <Path
                size={16}
                weight="bold"
                className="shrink-0"
                style={{ color: activeRoute.color }}
                aria-hidden="true"
              />
              <span className="truncate group-hover:text-[#0E5A7A] transition-surface">
                {activeRoute.title}
              </span>
              {focusBadge && (
                <span
                  className="shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white tabular-nums"
                  style={{ backgroundColor: activeRoute.color }}
                >
                  {focusBadge}
                </span>
              )}
              <CaretDown
                size={14}
                weight="bold"
                aria-hidden="true"
                className={`ml-0.5 shrink-0 text-[#4A5A66] transition-transform duration-180 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </div>
            <p className="mt-0.5 text-[13px] text-[#4A5A66] tabular-nums">{summaryText}</p>
          </button>
        ) : (
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#0F1E28]">
              <Path
                size={16}
                weight="bold"
                className="shrink-0"
                style={{ color: activeRoute.color }}
                aria-hidden="true"
              />
              <span className="truncate">{activeRoute.title}</span>
            </div>
            <p className="mt-0.5 text-[13px] text-[#4A5A66] tabular-nums">{summaryText}</p>
          </div>
        )}

        <button
          type="button"
          onClick={onClearRoute}
          aria-label="Clear active route"
          className="shrink-0 rounded-md p-1 text-[#4A5A66] hover:bg-[#F5F6F3] hover:text-[#0F1E28] transition-surface cursor-pointer"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      {/* Expandable Itinerary Legs & Stops Drawer */}
      {isExpandable && isExpanded && (
        <div id="active-route-drawer-body" className="border-t border-[#DCDFD9]">
          {/* Compact Drawer Toolbar */}
          <div className="flex items-center justify-between gap-2 border-b border-[#ECEEE9] bg-[#FAFBF9] px-3.5 py-1.5">
            {selection !== null ? (
              <button
                type="button"
                onClick={() => onSelect(null)}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px] font-semibold text-[#0F1E28] hover:bg-[#ECEEE9] transition-surface cursor-pointer"
              >
                <ArrowCounterClockwise
                  size={12}
                  weight="bold"
                  style={{ color: activeRoute.color }}
                  aria-hidden="true"
                />
                <span>Full route</span>
              </button>
            ) : (
              <span className="text-[12px] text-[#5B6B76]">Select a leg or stop to zoom in</span>
            )}

            {canToggleDayScope && (
              <button
                type="button"
                onClick={onToggleDayScope}
                aria-pressed={isDayScoped}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-surface cursor-pointer ${
                  isDayScoped
                    ? 'border-[#0F1E28] bg-[#0F1E28] text-white hover:bg-[#19303F]'
                    : 'border-[#DCDFD9] bg-white text-[#4A5A66] hover:bg-[#F5F6F3] hover:text-[#0F1E28]'
                }`}
              >
                {isDayScoped ? 'Day pins only' : 'All pins shown'}
              </button>
            )}
          </div>

          {/* Scrollable Route Timeline */}
          <div className="editorial-scroll max-h-[40vh] sm:max-h-[296px] overflow-y-auto px-2.5 py-2">
            {/* Origin Row */}
            {(() => {
              const isOriginSelected = selection?.kind === 'origin';
              return (
                <button
                  type="button"
                  onClick={() => onSelect(isOriginSelected ? null : { kind: 'origin' })}
                  aria-pressed={isOriginSelected}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-surface cursor-pointer ${
                    isOriginSelected
                      ? 'bg-[#F0F4F6] ring-1 ring-inset'
                      : 'hover:bg-[#F5F6F3]'
                  }`}
                  style={
                    isOriginSelected ? { ['--tw-ring-color' as string]: activeRoute.color } : undefined
                  }
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border-2 border-white text-[10px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: activeRoute.color }}
                    aria-hidden="true"
                  >
                    S
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold text-[#0F1E28]">
                      {activeRoute.originLabel}
                    </div>
                    <div className="text-[11px] text-[#5B6B76]">Start point</div>
                  </div>
                </button>
              );
            })()}

            {/* Legs + Numbered Stops */}
            {activeRoute.stops.map((stop, idx) => {
              const leg = legsDisplay[idx];
              const minutes = leg?.durationMinutes ?? stop.minutes;
              const distanceKm = leg?.distanceKm ?? stop.distanceKm;
              const isRoadVerified = leg?.isRoadVerified ?? false;
              const stepNum = stop.stepNumber ?? idx + 1;
              const fromLabel =
                idx === 0
                  ? activeRoute.originShortLabel ?? activeRoute.originLabel
                  : activeRoute.stops[idx - 1]?.shortLabel ?? activeRoute.stops[idx - 1]?.name;

              const isLegSelected = selection?.kind === 'leg' && selection.legIndex === idx;
              const isStopSelected = selection?.kind === 'stop' && selection.stopIndex === idx;

              return (
                <div key={`${stop.id}-${idx}`}>
                  {/* Driving Leg Connector */}
                  <div className="flex items-center gap-2 px-2 py-0.5">
                    <div
                      className="flex w-5 shrink-0 flex-col items-center self-stretch"
                      aria-hidden="true"
                    >
                      <span
                        className="flex-1 border-l-[1.5px] border-dashed"
                        style={{
                          borderColor:
                            isLegSelected || isStopSelected ? activeRoute.color : '#C5CAC1',
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSelect(isLegSelected ? null : { kind: 'leg', legIndex: idx })
                      }
                      aria-pressed={isLegSelected}
                      aria-label={`Zoom to leg ${stepNum}: ${fromLabel} to ${stop.name}, ${formatDuration(
                        minutes
                      )}`}
                      className={`my-0.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-medium tabular-nums transition-surface cursor-pointer ${
                        isLegSelected
                          ? 'border-transparent text-white shadow-xs'
                          : isStopSelected
                            ? 'border-[#C5CAC1] bg-[#F5F6F3] text-[#0F1E28]'
                            : 'border-[#E2E5DF] bg-[#FAFBF9] text-[#4A5A66] hover:border-[#C5CAC1] hover:bg-[#ECEEE9] hover:text-[#0F1E28]'
                      }`}
                      style={isLegSelected ? { backgroundColor: activeRoute.color } : undefined}
                    >
                      <Car
                        size={12}
                        weight="bold"
                        className="shrink-0"
                        style={isLegSelected ? undefined : { color: activeRoute.color }}
                        aria-hidden="true"
                      />
                      <span>
                        {isRoadVerified ? '' : '~'}
                        {formatDuration(minutes)}
                      </span>
                      {distanceKm !== undefined && distanceKm >= 0.1 && (
                        <span className={isLegSelected ? 'text-white/85' : 'text-[#6D7B84]'}>
                          · {distanceKm.toFixed(1)} km
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Numbered Stop Row */}
                  <button
                    type="button"
                    onClick={() =>
                      onSelect(isStopSelected ? null : { kind: 'stop', stopIndex: idx })
                    }
                    aria-pressed={isStopSelected}
                    aria-label={`Zoom to stop ${stepNum}: ${stop.name}`}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-surface cursor-pointer ${
                      isStopSelected
                        ? 'bg-[#F0F4F6] ring-1 ring-inset'
                        : 'hover:bg-[#F5F6F3]'
                    }`}
                    style={
                      isStopSelected
                        ? { ['--tw-ring-color' as string]: activeRoute.color }
                        : undefined
                    }
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold text-white shadow-xs tabular-nums"
                      style={{ backgroundColor: activeRoute.color }}
                      aria-hidden="true"
                    >
                      {stepNum}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-1.5">
                        {stop.time && (
                          <span
                            className="shrink-0 text-[12px] font-semibold tabular-nums"
                            style={{ color: activeRoute.color }}
                          >
                            {stop.time}
                          </span>
                        )}
                        <span className="truncate text-[13px] font-medium text-[#0F1E28]">
                          {stop.name}
                        </span>
                      </div>
                      {stop.itemLabel &&
                        stop.itemLabel.toLowerCase() !== stop.name.toLowerCase() && (
                          <div className="truncate text-[11px] text-[#5B6B76]">{stop.itemLabel}</div>
                        )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
