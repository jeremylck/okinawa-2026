import { memo, useState } from 'react';
import {
  ArrowDown,
  ArrowUUpLeft,
  Car,
  CaretDown,
  CheckSquare,
  CloudRain,
  MapPin,
  MinusSquare,
  Square,
  WarningCircle,
  Wind,
} from '../icons';
import { POI_BY_ID } from '../../data/pois';
import type { Hotel, ItineraryDay, ItineraryItemStatus } from '../../data/types';
import { PHASE_COLORS, formatDuration, getCategoryColor } from '../../utils/format';
import type { DayRoutePlan, RouteNode } from '../../utils/itineraryRoute';
import {
  getDayWeather,
  getItemHourlyWeather,
  type OkinawaWeatherBundle,
} from '../../utils/weather';
import { WeatherGlyph } from './WeatherGlyph';

interface ItineraryDayCardProps {
  day: ItineraryDay;
  isSelected: boolean;
  isPast: boolean;
  isToday: boolean;
  isCollapsed: boolean;
  usePlanB: boolean;
  plan: DayRoutePlan;
  baseHotel: Hotel;
  phase1Hotel?: Hotel;
  phase2Hotel?: Hotel;
  weatherBundle?: OkinawaWeatherBundle | null;
  itineraryStatus: Record<string, ItineraryItemStatus>;
  onPlotDayRoute: (day: ItineraryDay, usePlanB: boolean) => void;
  onSetDayPlanMode: (day: ItineraryDay, nextPlanB: boolean) => void;
  onPlotSingleLeg: (from: RouteNode, to: RouteNode, minutes: number, focusId?: string) => void;
  onSetItemStatus: (itemId: string, status: ItineraryItemStatus | null) => void;
  onToggleSkip: (day: ItineraryDay, itemId: string, isCurrentlySkipped: boolean) => void;
  onFocusSinglePoi: (day: ItineraryDay, itemId: string, poiId: string) => void;
  onToggleCollapse: (dayNum: number) => void;
}

export const ItineraryDayCard = memo(function ItineraryDayCard({
  day,
  isSelected,
  isPast,
  isToday,
  isCollapsed,
  usePlanB,
  plan,
  baseHotel,
  phase1Hotel,
  phase2Hotel,
  weatherBundle = null,
  itineraryStatus,
  onPlotDayRoute,
  onSetDayPlanMode,
  onPlotSingleLeg,
  onSetItemStatus,
  onToggleSkip,
  onFocusSinglePoi,
  onToggleCollapse,
}: ItineraryDayCardProps) {
  const [openWeatherItemId, setOpenWeatherItemId] = useState<string | null>(null);
  const dayItems = usePlanB && day.planBItems ? day.planBItems : day.items;
  const allLegsVerified = plan.legs.length > 0 && plan.legs.every((l) => l.isRoadVerified);
  const phaseColor = PHASE_COLORS[day.phase];
  const dayNum = String(day.day).padStart(2, '0');

  const dayDone = dayItems.filter((i) => itineraryStatus[i.id] === 'done').length;
  const daySkipped = dayItems.filter((i) => itineraryStatus[i.id] === 'skipped').length;
  const dayWeather = getDayWeather(weatherBundle, day, usePlanB, baseHotel);
  const isMutedPast = isPast && isCollapsed;

  return (
    <div
      className={`${isCollapsed ? 'px-3.5 py-2.5' : 'p-3.5'} transition-surface ${
        isSelected ? 'bg-[#F5F6F3]' : isMutedPast ? 'bg-[#FAFBF9]' : 'bg-white'
      }`}
      style={{
        boxShadow: `inset ${isSelected ? '4px' : '3px'} 0 0 ${
          isMutedPast ? `${phaseColor}80` : phaseColor
        }`,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onPlotDayRoute(day, usePlanB)}
          className="flex min-w-0 flex-1 items-start gap-3 text-left cursor-pointer group"
        >
          <span
            className={`font-display text-[18px] font-semibold leading-none tabular-nums pt-0.5 shrink-0 ${
              isMutedPast ? 'opacity-70' : ''
            }`}
            style={{ color: phaseColor }}
          >
            {dayNum}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] text-[#4A5A66] tabular-nums">
              <span className={`font-medium ${isMutedPast ? 'text-[#4A5A66]' : 'text-[#2E3E49]'}`}>
                {day.dateLabel}
              </span>
              {isToday && (
                <span
                  className="inline-flex items-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white"
                  style={{ backgroundColor: phaseColor }}
                >
                  Today
                </span>
              )}
              {!isCollapsed && (
                <>
                  <span className="text-[#C5CAC1]" aria-hidden="true">
                    ·
                  </span>
                  <span>{day.modeLabel}</span>
                </>
              )}
              <span className="text-[#C5CAC1]" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-[#265C42]">
                {dayDone}/{dayItems.length} done
              </span>
              {!isCollapsed && plan.legs.length > 0 && (
                <>
                  <span className="text-[#C5CAC1]" aria-hidden="true">
                    ·
                  </span>
                  <span>
                    {allLegsVerified ? '' : '~'}
                    {formatDuration(plan.totalDriveMinutes)} drive
                  </span>
                </>
              )}
              {daySkipped > 0 && <span className="text-[#4A5A66]">({daySkipped} skipped)</span>}
              {!isCollapsed && dayWeather && (
                <>
                  <span className="text-[#C5CAC1]" aria-hidden="true">
                    ·
                  </span>
                  <span
                    className="inline-flex items-center gap-1 font-medium text-[#2E3E49] tabular-nums"
                    title={dayWeather.summaryText}
                  >
                    <WeatherGlyph code={dayWeather.weatherCode} size={13} />
                    <span>
                      {dayWeather.tempMaxC}/{dayWeather.tempMinC}°C
                    </span>
                    <span className="text-[#4A5A66]">· {dayWeather.precipProbMax}%</span>
                    {dayWeather.windMaxMs >= 7 && (
                      <span className="inline-flex items-center gap-0.5 text-[#4A5A66]">
                        · <Wind size={11} aria-hidden="true" />
                        {dayWeather.windMaxMs}m/s
                      </span>
                    )}
                  </span>
                </>
              )}
              {!isCollapsed && day.weatherSensitivity === 'High' && (
                <>
                  <span className="text-[#C5CAC1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#8A5E10]">
                    <CloudRain size={13} aria-hidden="true" />
                    <span>Weather-sensitive</span>
                  </span>
                </>
              )}
            </div>
            <div
              className={`mt-0.5 font-semibold group-hover:text-[#0E5A7A] transition-surface ${
                isCollapsed
                  ? `truncate text-[13.5px] ${isMutedPast ? 'text-[#2E3E49]' : 'text-[#0F1E28]'}`
                  : 'text-[14px] text-[#0F1E28]'
              }`}
            >
              {day.title}
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          {!isCollapsed && day.planBPoiIds && (
            <div
              role="group"
              aria-label={`Route option for Day ${day.day}`}
              className="inline-flex shrink-0 rounded-md border border-[#DCDFD9] bg-[#ECEEE9] p-0.5 text-[13px]"
            >
              <button
                type="button"
                onClick={() => onSetDayPlanMode(day, false)}
                aria-pressed={!usePlanB}
                className={`rounded px-2 py-0.5 font-medium transition-surface cursor-pointer ${
                  !usePlanB
                    ? 'bg-white text-[#0F1E28] shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
                    : 'text-[#4A5A66] hover:text-[#0F1E28]'
                }`}
              >
                Primary
              </button>
              <button
                type="button"
                onClick={() => onSetDayPlanMode(day, true)}
                aria-pressed={usePlanB}
                className={`rounded px-2 py-0.5 font-medium transition-surface cursor-pointer ${
                  usePlanB
                    ? 'bg-[#8A5E10] text-white shadow-[0_1px_2px_rgba(15,30,40,0.08)]'
                    : 'text-[#4A5A66] hover:text-[#0F1E28]'
                }`}
              >
                Plan B
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onToggleCollapse(day.day)}
            aria-expanded={!isCollapsed}
            aria-controls={`day-${day.day}-body`}
            aria-label={`${isCollapsed ? 'Expand' : 'Collapse'} Day ${day.day} (${day.dateLabel})`}
            title={isCollapsed ? 'Expand day' : 'Collapse day'}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#4A5A66] hover:bg-[#ECEEE9] hover:text-[#0F1E28] transition-surface cursor-pointer"
          >
            <CaretDown
              size={15}
              weight="bold"
              aria-hidden="true"
              className={`transition-transform duration-180 ${isCollapsed ? '-rotate-90' : ''}`}
            />
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div id={`day-${day.day}-body`}>
          {usePlanB && day.planBNote && (
            <p className="mt-1.5 pl-8 text-[13px] font-medium text-[#8A5E10]">{day.planBNote}</p>
          )}

          {!usePlanB && day.alwaysShowPlanBNote && day.planBNote && (
            <p className="mt-1.5 pl-8 text-[13px] text-[#4A5A66]">{day.planBNote}</p>
          )}

          {/* Timed Activity Checklist */}
          <ul className="mt-3 pl-8">
        {dayItems.map((item, idx) => {
          const status = itineraryStatus[item.id];
          const isDone = status === 'done';
          const isSkipped = status === 'skipped';
          const arrivalLegs = isSkipped ? undefined : plan.itemArrivalLegs[item.id];
          const firstLeg = arrivalLegs?.[0];
          const secondLeg = arrivalLegs?.[1];
          const prevItem = idx > 0 ? dayItems[idx - 1] : null;
          const showFromLabel =
            Boolean(firstLeg) &&
            (firstLeg === plan.legs[0] ||
              !prevItem ||
              itineraryStatus[prevItem.id] === 'skipped' ||
              Boolean(prevItem.hotelStop) ||
              (prevItem.routePoiIds ?? prevItem.poiIds ?? []).length === 0);

          const nextItem = idx < dayItems.length - 1 ? dayItems[idx + 1] : null;
          const nextHasArrivalLeg =
            Boolean(nextItem) &&
            itineraryStatus[nextItem!.id] !== 'skipped' &&
            Boolean(plan.itemArrivalLegs[nextItem!.id]?.[0]);
          const isLastBeforeReturn = idx === dayItems.length - 1 && Boolean(plan.returnLeg);
          const hasNextRow = idx < dayItems.length - 1 || Boolean(plan.returnLeg);
          const nextIsConnector = nextHasArrivalLeg || isLastBeforeReturn;
          const itemWeather = getItemHourlyWeather(
            weatherBundle,
            day,
            item,
            usePlanB,
            baseHotel,
            phase1Hotel,
            phase2Hotel
          );
          const isWeatherOpen = Boolean(itemWeather) && openWeatherItemId === item.id;

          return (
            <li key={item.id}>
              {firstLeg && (
                <div className="flex items-stretch gap-2">
                  <div className="flex w-[18px] shrink-0 flex-col items-center" aria-hidden="true">
                    <span className="flex-1 border-l-[1.5px] border-dashed border-[#C5CAC1]" />
                    <svg
                      width="9"
                      height="7"
                      viewBox="0 0 10 7"
                      fill="currentColor"
                      className="-mt-0.5 shrink-0 text-[#9AA4AA]"
                    >
                      <path d="M1 1.2L5 5.4L9 1.2H1Z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1 py-1.5">
                    <button
                      type="button"
                      onClick={() => onPlotSingleLeg(firstLeg.from, firstLeg.to, firstLeg.minutes)}
                      className="-ml-1.5 inline-flex flex-wrap items-center gap-1 rounded px-1.5 py-0.5 text-[12px] font-medium text-[#4A5A66] hover:bg-[#ECEEE9]/90 hover:text-[#0F1E28] transition-surface cursor-pointer tabular-nums"
                      title={`Show route: ${firstLeg.from.name} → ${firstLeg.to.name}`}
                    >
                      <ArrowDown
                        size={11}
                        weight="bold"
                        className="shrink-0 text-[#0E5A7A]"
                        aria-hidden="true"
                      />
                      <Car
                        size={12}
                        weight="bold"
                        className="shrink-0 text-[#0E5A7A]"
                        aria-hidden="true"
                      />
                      <span>
                        {firstLeg.isRoadVerified ? '' : '~'}
                        {formatDuration(firstLeg.minutes)} drive
                      </span>
                      {firstLeg.isRoadVerified &&
                        firstLeg.distanceKm !== undefined &&
                        firstLeg.distanceKm >= 0.5 && (
                          <span className="text-[#74828A]">
                            · {firstLeg.distanceKm.toFixed(1)} km
                          </span>
                        )}
                      {showFromLabel && (
                        <span className="text-[#74828A]">· from {firstLeg.from.shortLabel}</span>
                      )}
                      {secondLeg && (
                        <span className="text-[#74828A]">
                          + {secondLeg.isRoadVerified ? '' : '~'}
                          {formatDuration(secondLeg.minutes)} to {secondLeg.to.shortLabel}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-stretch gap-2">
                <div className="flex w-[18px] shrink-0 flex-col items-center">
                  <button
                    type="button"
                    onClick={() => onSetItemStatus(item.id, isDone ? null : 'done')}
                    aria-pressed={isDone}
                    aria-label={`Mark "${item.time} ${item.label}" as ${
                      isDone ? 'not done' : 'done'
                    }`}
                    className="mt-0.5 shrink-0 cursor-pointer text-[#4A5A66] hover:text-[#0F1E28]"
                  >
                    {isDone ? (
                      <CheckSquare
                        size={18}
                        weight="fill"
                        className="text-[#265C42]"
                        aria-hidden="true"
                      />
                    ) : isSkipped ? (
                      <MinusSquare
                        size={18}
                        weight="fill"
                        className="text-[#8E989E]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square size={18} aria-hidden="true" />
                    )}
                  </button>
                  {hasNextRow && (
                    <span
                      aria-hidden="true"
                      className={`mt-1 flex-1 border-l ${
                        nextIsConnector
                          ? 'border-l-[1.5px] border-dashed border-[#C5CAC1]'
                          : 'border-[#E2E5DF]'
                      }`}
                    />
                  )}
                </div>

                <div
                  className={`min-w-0 flex-1 ${
                    !hasNextRow ? 'pb-0' : nextIsConnector ? 'pb-1' : 'pb-2.5'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0 flex-1 text-[13px]">
                      <span className="inline-flex items-center gap-1 mr-2 align-baseline">
                        <span
                          className={`font-semibold tabular-nums ${
                            isDone || isSkipped ? 'text-[#74828A]' : 'text-[#0E5A7A]'
                          }`}
                        >
                          {item.time}
                        </span>
                        {itemWeather && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenWeatherItemId((prev) => (prev === item.id ? null : item.id))
                            }
                            title={itemWeather.summaryText}
                            aria-label={`${item.time} weather: ${itemWeather.summaryText}`}
                            aria-expanded={isWeatherOpen}
                            className="inline-flex items-center justify-center rounded p-0.5 hover:bg-[#ECEEE9] transition-surface cursor-pointer align-middle"
                          >
                            <WeatherGlyph
                              code={itemWeather.weatherCode}
                              isNight={itemWeather.isNight}
                              size={14}
                              muted={isDone || isSkipped}
                            />
                          </button>
                        )}
                      </span>
                      <span
                        className={`font-medium ${
                          isDone || isSkipped ? 'line-through text-[#74828A]' : 'text-[#0F1E28]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSkip(day, item.id, isSkipped)}
                      aria-pressed={isSkipped}
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[13px] font-medium transition-surface cursor-pointer ${
                        isSkipped
                          ? 'bg-[#2E3E49] text-white'
                          : 'text-[#4A5A66] hover:bg-[#ECEEE9] hover:text-[#0F1E28]'
                      }`}
                    >
                      {isSkipped ? 'Skipped' : 'Skip'}
                    </button>
                  </div>

                  {isWeatherOpen && itemWeather && (
                    <div className="mt-1 inline-flex flex-wrap items-center gap-1.5 rounded border border-[#DCDFD9] bg-[#FAFBF9] px-2 py-0.5 text-[12px] text-[#2E3E49] tabular-nums">
                      <WeatherGlyph
                        code={itemWeather.weatherCode}
                        isNight={itemWeather.isNight}
                        size={13}
                      />
                      <span className="font-medium">{itemWeather.label}</span>
                      <span className="text-[#4A5A66]">
                        · {itemWeather.tempC}°C · {itemWeather.precipProb}% rain
                        {itemWeather.precipMm >= 0.5 ? ` (${itemWeather.precipMm} mm)` : ''} ·{' '}
                        {itemWeather.windMs} m/s · {itemWeather.regionLabel}
                      </span>
                    </div>
                  )}

                  {item.note && (
                    <div
                      className={`mt-0.5 text-[13px] ${
                        isDone || isSkipped ? 'text-[#8E989E]' : 'text-[#4A5A66]'
                      }`}
                    >
                      {item.note}
                    </div>
                  )}

                  {item.poiIds && item.poiIds.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {item.poiIds.map((poiId) => {
                        const poi = POI_BY_ID[poiId];
                        if (!poi) return null;
                        const isClosedToday = poi.closedDays?.includes(day.weekday) ?? false;
                        return (
                          <button
                            key={poi.id}
                            type="button"
                            onClick={() => onFocusSinglePoi(day, item.id, poi.id)}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[13px] transition-surface cursor-pointer ${
                              isClosedToday
                                ? 'border-[#D68A8A] bg-[#FDF2F2] text-[#8E2424] hover:bg-[#FCE8E8]'
                                : 'border-[#DCDFD9] bg-[#F5F6F3] text-[#2E3E49] hover:border-[#C5CAC1] hover:bg-[#ECEEE9] hover:text-[#0F1E28]'
                            }`}
                            title={
                              isClosedToday
                                ? `Closed on ${day.dateLabel.split(',')[0]}`
                                : poi.tightWindowNote ?? poi.hours
                            }
                          >
                            <MapPin
                              size={12}
                              weight="fill"
                              style={{
                                color: isClosedToday ? '#A83232' : getCategoryColor(poi.category),
                              }}
                              aria-hidden="true"
                            />
                            <span>{poi.name}</span>
                            {isClosedToday && (
                              <WarningCircle
                                size={13}
                                weight="fill"
                                className="text-[#A83232]"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}

        {plan.returnLeg && (
          <li>
            <div className="flex items-stretch gap-2">
              <div className="flex w-[18px] shrink-0 flex-col items-center" aria-hidden="true">
                <span className="h-3 border-l-[1.5px] border-dashed border-[#C5CAC1]" />
                <svg
                  width="9"
                  height="7"
                  viewBox="0 0 10 7"
                  fill="currentColor"
                  className="-mt-0.5 shrink-0 text-[#9AA4AA]"
                >
                  <path d="M1 1.2L5 5.4L9 1.2H1Z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1 py-1">
                <button
                  type="button"
                  onClick={() =>
                    onPlotSingleLeg(
                      plan.returnLeg!.from,
                      plan.returnLeg!.to,
                      plan.returnLeg!.minutes
                    )
                  }
                  className="-ml-1.5 inline-flex flex-wrap items-center gap-1 rounded px-1.5 py-0.5 text-[12px] font-medium text-[#4A5A66] hover:bg-[#ECEEE9]/90 hover:text-[#0F1E28] transition-surface cursor-pointer tabular-nums"
                  title={`Show return route: ${plan.returnLeg.from.name} → ${plan.returnLeg.to.name}`}
                >
                  <ArrowUUpLeft
                    size={12}
                    weight="bold"
                    className="shrink-0 text-[#0E5A7A]"
                    aria-hidden="true"
                  />
                  <span>
                    Return to {baseHotel.shortName ?? baseHotel.name} ·{' '}
                    {plan.returnLeg.isRoadVerified ? '' : '~'}
                    {formatDuration(plan.returnLeg.minutes)} drive
                  </span>
                  {plan.returnLeg.isRoadVerified &&
                    plan.returnLeg.distanceKm !== undefined &&
                    plan.returnLeg.distanceKm >= 0.5 && (
                      <span className="text-[#74828A]">
                        · {plan.returnLeg.distanceKm.toFixed(1)} km
                      </span>
                    )}
                </button>
              </div>
            </div>
          </li>
        )}
      </ul>
        </div>
      )}
    </div>
  );
});
