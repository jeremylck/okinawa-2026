import { POI_BY_ID } from '../data/pois';
import type { Area, Hotel, ItineraryDay, ItineraryItem } from '../data/types';

export type WeatherRegion = Area;

export const WEATHER_REGIONS: Record<
  WeatherRegion,
  { label: string; shortLabel: string; lat: number; lng: number }
> = {
  North: { label: 'Motobu / North', shortLabel: 'Motobu', lat: 26.6943, lng: 127.878 },
  Central: { label: 'Onna / Central', shortLabel: 'Onna', lat: 26.4633, lng: 127.8166 },
  Naha: { label: 'Naha / South', shortLabel: 'Naha', lat: 26.2121, lng: 127.6736 },
};

export interface DailyWeatherPoint {
  dateIso: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipProbMax: number;
  precipSumMm: number;
  windMaxMs: number;
}

export interface HourlyWeatherPoint {
  timeIso: string;
  dateIso: string;
  hour: number;
  weatherCode: number;
  tempC: number;
  precipProb: number;
  precipMm: number;
  windMs: number;
}

export interface RegionWeatherForecast {
  dailyByDate: Record<string, DailyWeatherPoint>;
  hourlyByDateHour: Record<string, HourlyWeatherPoint>;
}

export interface OkinawaWeatherBundle {
  fetchedAt: number;
  regions: Partial<Record<WeatherRegion, RegionWeatherForecast>>;
}

export interface ResolvedDayWeather {
  weatherCode: number;
  label: string;
  tempMaxC: number;
  tempMinC: number;
  precipProbMax: number;
  precipSumMm: number;
  windMaxMs: number;
  region: WeatherRegion;
  regionLabel: string;
  summaryText: string;
}

export interface ResolvedItemWeather {
  weatherCode: number;
  label: string;
  isNight: boolean;
  tempC: number;
  precipProb: number;
  precipMm: number;
  windMs: number;
  region: WeatherRegion;
  regionLabel: string;
  summaryText: string;
}

export type WeatherKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'thunder'
  | 'snow';

export interface WmoDescription {
  label: string;
  severity: number;
  kind: WeatherKind;
}

interface OpenMeteoForecastResponse {
  daily?: {
    time?: string[];
    weather_code?: Array<number | null>;
    temperature_2m_max?: Array<number | null>;
    temperature_2m_min?: Array<number | null>;
    precipitation_probability_max?: Array<number | null>;
    precipitation_sum?: Array<number | null>;
    wind_speed_10m_max?: Array<number | null>;
  };
  hourly?: {
    time?: string[];
    weather_code?: Array<number | null>;
    temperature_2m?: Array<number | null>;
    precipitation_probability?: Array<number | null>;
    precipitation?: Array<number | null>;
    wind_speed_10m?: Array<number | null>;
  };
}

export const WEATHER_CACHE_KEY = 'okinawa-2026-weather-cache-v1';
export const CACHE_TTL_MS = 60 * 60 * 1000;
export const MAX_STALE_MS = 24 * 60 * 60 * 1000;
export const HOURLY_MAX_DAY_OFFSET = 2;

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const MS_PER_DAY = 86_400_000;
const FETCH_TIMEOUT_MS = 8000;
const MAX_STORED_HOURS = 96;
const REGION_ORDER: WeatherRegion[] = ['North', 'Central', 'Naha'];

let memoryBundle: OkinawaWeatherBundle | null = null;
let hydrated = false;
let inFlightFetch: Promise<OkinawaWeatherBundle | null> | null = null;

export function describeWmoCode(code: number): WmoDescription {
  if (code === 0) return { label: 'Clear', severity: 0, kind: 'clear' };
  if (code === 1) return { label: 'Mostly clear', severity: 0.5, kind: 'clear' };
  if (code === 2) return { label: 'Partly cloudy', severity: 1, kind: 'partly-cloudy' };
  if (code === 3) return { label: 'Overcast', severity: 2, kind: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Foggy', severity: 3, kind: 'fog' };
  if (code === 51 || code === 53 || code === 55 || code === 56 || code === 57) {
    return { label: code >= 55 ? 'Drizzle' : 'Light drizzle', severity: 4, kind: 'rain' };
  }
  if (code === 61 || code === 66 || code === 80) {
    return { label: 'Light showers', severity: 5, kind: 'rain' };
  }
  if (code === 63 || code === 81) return { label: 'Showers', severity: 6, kind: 'rain' };
  if (code === 65 || code === 67 || code === 82) {
    return { label: 'Heavy rain', severity: 7, kind: 'rain' };
  }
  if (code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86) {
    return { label: 'Snow', severity: 5, kind: 'snow' };
  }
  if (code === 95 || code === 96 || code === 99) {
    return { label: 'Thunderstorm', severity: 8, kind: 'thunder' };
  }
  return { label: 'Cloudy', severity: 2, kind: 'cloudy' };
}

export function coordsToWeatherRegion(coords: [number, number]): WeatherRegion {
  if (coords[0] >= 26.52) return 'North';
  if (coords[0] >= 26.30) return 'Central';
  return 'Naha';
}

export function resolveDayWeatherRegion(
  day: ItineraryDay,
  usePlanB: boolean,
  baseHotel: Hotel
): WeatherRegion {
  const items = usePlanB && day.planBItems ? day.planBItems : day.items;
  const nonTransitRegions: WeatherRegion[] = [];
  const allPoiRegions: WeatherRegion[] = [];

  for (const item of items) {
    const primaryId = item.routePoiIds?.[0] ?? item.poiIds?.[0];
    if (!primaryId) continue;
    const poi = POI_BY_ID[primaryId];
    if (!poi) continue;
    const region = coordsToWeatherRegion(poi.coords);
    allPoiRegions.push(region);
    if (poi.category !== 'transit') {
      nonTransitRegions.push(region);
    }
  }

  const pool = nonTransitRegions.length > 0 ? nonTransitRegions : allPoiRegions;
  if (pool.length === 0) {
    return coordsToWeatherRegion(baseHotel.coords);
  }

  const counts: Record<WeatherRegion, number> = { North: 0, Central: 0, Naha: 0 };
  for (const region of pool) {
    counts[region] += 1;
  }

  let bestRegion: WeatherRegion = pool[0];
  let bestCount = -1;
  for (const region of REGION_ORDER) {
    if (counts[region] > bestCount) {
      bestCount = counts[region];
      bestRegion = region;
    }
  }
  return bestRegion;
}

export function resolveItemWeatherRegion(
  day: ItineraryDay,
  item: ItineraryItem,
  usePlanB: boolean,
  baseHotel: Hotel,
  phase1Hotel?: Hotel,
  phase2Hotel?: Hotel
): WeatherRegion {
  const poiId = item.poiIds?.[0];
  if (poiId) {
    const poi = POI_BY_ID[poiId];
    if (poi) return coordsToWeatherRegion(poi.coords);
  }
  if (item.hotelStop === 'phase1') {
    return phase1Hotel ? coordsToWeatherRegion(phase1Hotel.coords) : 'Central';
  }
  if (item.hotelStop === 'phase2') {
    return phase2Hotel ? coordsToWeatherRegion(phase2Hotel.coords) : 'Naha';
  }
  return resolveDayWeatherRegion(day, usePlanB, baseHotel);
}

export function parseItemHourWindow(
  timeStr: string
): { startHour: number; endHour: number } | null {
  const trimmed = timeStr.trim();
  const match = /^(\d{1,2}):(\d{2})(?:\s*[–-]\s*(\d{1,2}):(\d{2}))?$/.exec(trimmed);
  if (!match) return null;

  const sh = Number(match[1]);
  const sm = Number(match[2]);
  if (sh < 0 || sh > 23 || sm < 0 || sm > 59) return null;

  if (match[3] === undefined || match[4] === undefined) {
    const h = sm >= 45 ? Math.min(23, sh + 1) : sh;
    return { startHour: h, endHour: h };
  }

  const eh = Number(match[3]);
  const em = Number(match[4]);
  if (eh < 0 || eh > 23 || em < 0 || em > 59) return null;

  const startHour = sh;
  const endHour = em >= 15 ? Math.min(23, eh) : Math.max(sh, eh - 1);
  return { startHour, endHour: Math.max(startHour, endHour) };
}

export function jstDayDiff(dateIso: string, nowMs = Date.now()): number {
  const jstNow = new Date(nowMs + JST_OFFSET_MS);
  const todayUtc = Date.UTC(
    jstNow.getUTCFullYear(),
    jstNow.getUTCMonth(),
    jstNow.getUTCDate()
  );
  const parts = dateIso.split('-');
  if (parts.length !== 3) return NaN;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return NaN;
  if (m < 1 || m > 12 || d < 1 || d > 31) return NaN;
  const targetUtc = Date.UTC(y, m - 1, d);
  return Math.round((targetUtc - todayUtc) / MS_PER_DAY);
}

export function formatJstClockTime(epochMs: number): string {
  const jst = new Date(epochMs + JST_OFFSET_MS);
  const hh = String(jst.getUTCHours()).padStart(2, '0');
  const mm = String(jst.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm} JST`;
}

function roundOneDecimal(val: number): number {
  return Math.round(val * 10) / 10;
}

function getRegionForecastWithFallback(
  bundle: OkinawaWeatherBundle,
  preferredRegion: WeatherRegion
): { region: WeatherRegion; forecast: RegionWeatherForecast } | null {
  const direct = bundle.regions[preferredRegion];
  if (direct) {
    return { region: preferredRegion, forecast: direct };
  }
  for (const fallback of REGION_ORDER) {
    const candidate = bundle.regions[fallback];
    if (candidate) {
      return { region: fallback, forecast: candidate };
    }
  }
  return null;
}

export function getDayWeather(
  bundle: OkinawaWeatherBundle | null,
  day: ItineraryDay,
  usePlanB: boolean,
  baseHotel: Hotel,
  nowMs = Date.now()
): ResolvedDayWeather | null {
  if (!bundle) return null;
  const diff = jstDayDiff(day.dateIso, nowMs);
  if (Number.isNaN(diff) || diff < 0) return null;

  const preferredRegion = resolveDayWeatherRegion(day, usePlanB, baseHotel);
  const resolved = getRegionForecastWithFallback(bundle, preferredRegion);
  if (!resolved) return null;

  const daily = resolved.forecast.dailyByDate[day.dateIso];
  if (!daily) return null;

  const { label } = describeWmoCode(daily.weatherCode);
  const tempMaxC = Math.round(daily.tempMaxC);
  const tempMinC = Math.round(daily.tempMinC);
  const precipProbMax = Math.round(daily.precipProbMax);
  const precipSumMm = roundOneDecimal(daily.precipSumMm);
  const windMaxMs = Math.round(daily.windMaxMs);
  const regionLabel = WEATHER_REGIONS[resolved.region].label;
  const rainMmPart = precipSumMm >= 0.5 ? ` (${precipSumMm} mm)` : '';
  const summaryText = `${regionLabel} · ${label} · ${tempMaxC}/${tempMinC}°C · ${precipProbMax}% rain${rainMmPart} · max wind ${windMaxMs} m/s`;

  return {
    weatherCode: daily.weatherCode,
    label,
    tempMaxC,
    tempMinC,
    precipProbMax,
    precipSumMm,
    windMaxMs,
    region: resolved.region,
    regionLabel,
    summaryText,
  };
}

export function getItemHourlyWeather(
  bundle: OkinawaWeatherBundle | null,
  day: ItineraryDay,
  item: ItineraryItem,
  usePlanB: boolean,
  baseHotel: Hotel,
  phase1Hotel?: Hotel,
  phase2Hotel?: Hotel,
  nowMs = Date.now()
): ResolvedItemWeather | null {
  if (!bundle) return null;
  const diff = jstDayDiff(day.dateIso, nowMs);
  if (Number.isNaN(diff) || diff < 0 || diff > HOURLY_MAX_DAY_OFFSET) return null;

  const window = parseItemHourWindow(item.time);
  if (!window) return null;

  const preferredRegion = resolveItemWeatherRegion(
    day,
    item,
    usePlanB,
    baseHotel,
    phase1Hotel,
    phase2Hotel
  );

  const candidateOrder: WeatherRegion[] = [
    preferredRegion,
    ...REGION_ORDER.filter((r) => r !== preferredRegion),
  ];

  let selectedRegion: WeatherRegion | null = null;
  let points: HourlyWeatherPoint[] = [];

  for (const region of candidateOrder) {
    const forecast = bundle.regions[region];
    if (!forecast) continue;
    const gathered: HourlyWeatherPoint[] = [];
    for (let h = window.startHour; h <= window.endHour; h += 1) {
      const key = `${day.dateIso}T${String(h).padStart(2, '0')}`;
      const pt = forecast.hourlyByDateHour[key];
      if (pt) gathered.push(pt);
    }
    if (gathered.length > 0) {
      selectedRegion = region;
      points = gathered;
      break;
    }
  }

  if (!selectedRegion || points.length === 0) return null;

  let worst = points[0];
  let worstSeverity = describeWmoCode(worst.weatherCode).severity;
  let tempSum = 0;
  let precipProbMax = 0;
  let precipMmSum = 0;
  let windMax = 0;

  for (const pt of points) {
    const sev = describeWmoCode(pt.weatherCode).severity;
    if (
      sev > worstSeverity ||
      (sev === worstSeverity &&
        (pt.precipMm > worst.precipMm ||
          (pt.precipMm === worst.precipMm && pt.precipProb > worst.precipProb)))
    ) {
      worst = pt;
      worstSeverity = sev;
    }
    tempSum += pt.tempC;
    if (pt.precipProb > precipProbMax) precipProbMax = pt.precipProb;
    precipMmSum += pt.precipMm;
    if (pt.windMs > windMax) windMax = pt.windMs;
  }

  const weatherCode = worst.weatherCode;
  const { label } = describeWmoCode(weatherCode);
  const tempC = Math.round(tempSum / points.length);
  const precipProb = Math.round(precipProbMax);
  const precipMm = roundOneDecimal(precipMmSum);
  const windMs = Math.round(windMax);
  const isNight = window.endHour < 7 || window.startHour >= 18;
  const regionLabel = WEATHER_REGIONS[selectedRegion].label;
  const rainMmPart = precipMm >= 0.5 ? ` (${precipMm} mm)` : '';
  const summaryText = `${item.time} · ${label} · ${tempC}°C · ${precipProb}% rain${rainMmPart} · ${windMs} m/s · ${regionLabel}`;

  return {
    weatherCode,
    label,
    isNight,
    tempC,
    precipProb,
    precipMm,
    windMs,
    region: selectedRegion,
    regionLabel,
    summaryText,
  };
}

function isValidRegionForecast(value: unknown): value is RegionWeatherForecast {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<RegionWeatherForecast>;
  return (
    Boolean(candidate.dailyByDate) &&
    typeof candidate.dailyByDate === 'object' &&
    Boolean(candidate.hourlyByDateHour) &&
    typeof candidate.hourlyByDateHour === 'object'
  );
}

function ensureHydrated(): void {
  if (hydrated) return;
  hydrated = true;
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<OkinawaWeatherBundle> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.fetchedAt !== 'number' ||
      !Number.isFinite(parsed.fetchedAt) ||
      !parsed.regions ||
      typeof parsed.regions !== 'object'
    ) {
      return;
    }
    const regions: Partial<Record<WeatherRegion, RegionWeatherForecast>> = {};
    for (const region of REGION_ORDER) {
      const candidate = parsed.regions[region];
      if (isValidRegionForecast(candidate)) {
        regions[region] = candidate;
      }
    }
    if (Object.keys(regions).length > 0) {
      memoryBundle = { fetchedAt: parsed.fetchedAt, regions };
    }
  } catch {
    // Ignore malformed cache
  }
}

function saveBundleToStorage(bundle: OkinawaWeatherBundle): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(bundle));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function getCachedOkinawaWeather(
  nowMs = Date.now()
): { bundle: OkinawaWeatherBundle; isFresh: boolean } | null {
  ensureHydrated();
  if (!memoryBundle) return null;
  const ageMs = nowMs - memoryBundle.fetchedAt;
  if (ageMs > MAX_STALE_MS) return null;
  return {
    bundle: memoryBundle,
    isFresh: ageMs >= 0 && ageMs < CACHE_TTL_MS,
  };
}

function finiteOrZero(val: number | null | undefined): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : 0;
}

function parseOpenMeteoResponse(raw: OpenMeteoForecastResponse): RegionWeatherForecast | null {
  const dailyTimes = raw.daily?.time;
  if (!Array.isArray(dailyTimes) || dailyTimes.length === 0) return null;

  const dailyByDate: Record<string, DailyWeatherPoint> = {};
  const dCodes = raw.daily?.weather_code ?? [];
  const dMaxT = raw.daily?.temperature_2m_max ?? [];
  const dMinT = raw.daily?.temperature_2m_min ?? [];
  const dProb = raw.daily?.precipitation_probability_max ?? [];
  const dSum = raw.daily?.precipitation_sum ?? [];
  const dWind = raw.daily?.wind_speed_10m_max ?? [];

  for (let i = 0; i < dailyTimes.length; i += 1) {
    const dateIso = dailyTimes[i];
    if (typeof dateIso !== 'string' || !dateIso) continue;
    const tempMax = dMaxT[i];
    const tempMin = dMinT[i];
    if (typeof tempMax !== 'number' || typeof tempMin !== 'number') continue;
    dailyByDate[dateIso] = {
      dateIso,
      weatherCode: finiteOrZero(dCodes[i]),
      tempMaxC: tempMax,
      tempMinC: tempMin,
      precipProbMax: finiteOrZero(dProb[i]),
      precipSumMm: finiteOrZero(dSum[i]),
      windMaxMs: finiteOrZero(dWind[i]),
    };
  }

  const hourlyByDateHour: Record<string, HourlyWeatherPoint> = {};
  const hourlyTimes = raw.hourly?.time ?? [];
  const hCodes = raw.hourly?.weather_code ?? [];
  const hTemp = raw.hourly?.temperature_2m ?? [];
  const hProb = raw.hourly?.precipitation_probability ?? [];
  const hPrecip = raw.hourly?.precipitation ?? [];
  const hWind = raw.hourly?.wind_speed_10m ?? [];

  const limit = Math.min(hourlyTimes.length, MAX_STORED_HOURS);
  for (let i = 0; i < limit; i += 1) {
    const timeIso = hourlyTimes[i];
    if (typeof timeIso !== 'string') continue;
    const [dateIso, hm] = timeIso.split('T');
    if (!dateIso || !hm) continue;
    const hour = Number(hm.slice(0, 2));
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) continue;
    const tempC = hTemp[i];
    if (typeof tempC !== 'number' || !Number.isFinite(tempC)) continue;

    const key = `${dateIso}T${String(hour).padStart(2, '0')}`;
    hourlyByDateHour[key] = {
      timeIso,
      dateIso,
      hour,
      weatherCode: finiteOrZero(hCodes[i]),
      tempC,
      precipProb: finiteOrZero(hProb[i]),
      precipMm: finiteOrZero(hPrecip[i]),
      windMs: finiteOrZero(hWind[i]),
    };
  }

  if (Object.keys(dailyByDate).length === 0) return null;
  return { dailyByDate, hourlyByDateHour };
}

function buildRegionForecastUrl(region: WeatherRegion): string {
  const { lat, lng } = WEATHER_REGIONS[region];
  return (
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max` +
    `&hourly=weather_code,temperature_2m,precipitation_probability,precipitation,wind_speed_10m` +
    `&wind_speed_unit=ms&timezone=Asia%2FTokyo&forecast_days=16`
  );
}

async function fetchRegionForecast(
  region: WeatherRegion,
  signal: AbortSignal
): Promise<RegionWeatherForecast | null> {
  const res = await fetch(buildRegionForecastUrl(region), { signal });
  if (!res.ok) return null;
  const json = (await res.json()) as OpenMeteoForecastResponse;
  return parseOpenMeteoResponse(json);
}

export async function fetchOkinawaWeather(options?: {
  force?: boolean;
  signal?: AbortSignal;
  nowMs?: number;
}): Promise<OkinawaWeatherBundle | null> {
  const nowMs = options?.nowMs ?? Date.now();
  if (options?.signal?.aborted) return null;

  const cached = getCachedOkinawaWeather(nowMs);
  if (!options?.force && cached?.isFresh) {
    return cached.bundle;
  }

  if (!options?.force && inFlightFetch) {
    return inFlightFetch;
  }

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (options?.signal) {
    options.signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  let task: Promise<OkinawaWeatherBundle | null> | null = null;
  task = (async (): Promise<OkinawaWeatherBundle | null> => {
    try {
      const settled = await Promise.allSettled(
        REGION_ORDER.map(async (region) => ({
          region,
          forecast: await fetchRegionForecast(region, controller.signal),
        }))
      );

      const regions: Partial<Record<WeatherRegion, RegionWeatherForecast>> = {};
      for (const entry of settled) {
        if (entry.status === 'fulfilled' && entry.value.forecast) {
          regions[entry.value.region] = entry.value.forecast;
        }
      }

      if (Object.keys(regions).length === 0) {
        return cached?.bundle ?? null;
      }

      const bundle: OkinawaWeatherBundle = {
        fetchedAt: options?.nowMs ?? Date.now(),
        regions,
      };
      memoryBundle = bundle;
      hydrated = true;
      saveBundleToStorage(bundle);
      return bundle;
    } catch {
      return cached?.bundle ?? null;
    } finally {
      globalThis.clearTimeout(timeoutId);
      if (options?.signal) {
        options.signal.removeEventListener('abort', onExternalAbort);
      }
      if (task && inFlightFetch === task) {
        inFlightFetch = null;
      }
    }
  })();

  if (!options?.force) {
    inFlightFetch = task;
  }

  return task;
}

export function resetWeatherCacheForTests(): void {
  memoryBundle = null;
  hydrated = false;
  inFlightFetch = null;
}
