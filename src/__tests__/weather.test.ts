import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HOTELS } from '../data/hotels';
import { ITINERARY_DAYS } from '../data/itinerary';
import {
  CACHE_TTL_MS,
  MAX_STALE_MS,
  WEATHER_CACHE_KEY,
  fetchOkinawaWeather,
  getCachedOkinawaWeather,
  getDayWeather,
  getItemHourlyWeather,
  jstDayDiff,
  parseItemHourWindow,
  resetWeatherCacheForTests,
  resolveDayWeatherRegion,
  resolveItemWeatherRegion,
  type OkinawaWeatherBundle,
} from '../utils/weather';

function createStorageMock(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: vi.fn((key: string) => store.get(key) ?? null),
    setItem: vi.fn((key: string, val: string) => {
      store.set(key, val);
    }),
    removeItem: vi.fn((key: string) => {
      store.delete(key);
    }),
  };
}

function makeSampleOpenMeteoPayload(baseTemp = 24) {
  const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];
  const hourlyTimes: string[] = [];
  const hourlyCodes: number[] = [];
  const hourlyTemps: number[] = [];
  const hourlyProbs: number[] = [];
  const hourlyPrecip: number[] = [];
  const hourlyWind: number[] = [];

  for (const dateIso of days) {
    for (let h = 0; h < 24; h += 1) {
      const hh = String(h).padStart(2, '0');
      hourlyTimes.push(`${dateIso}T${hh}:00`);
      const isAfternoonRain = dateIso === '2026-12-11' && h === 16;
      hourlyCodes.push(isAfternoonRain ? 63 : h === 15 ? 3 : 2);
      hourlyTemps.push(baseTemp + (h >= 12 && h <= 16 ? 2 : 0));
      hourlyProbs.push(isAfternoonRain ? 85 : 20);
      hourlyPrecip.push(isAfternoonRain ? 3.4 : 0.0);
      hourlyWind.push(isAfternoonRain ? 8.2 : 4.1);
    }
  }

  return {
    daily: {
      time: days,
      weather_code: [61, 63, 3, 80],
      temperature_2m_max: [25.4, 23.6, 24.2, 26.1],
      temperature_2m_min: [20.8, 19.3, 20.1, 21.4],
      precipitation_probability_max: [80, 90, 40, 70],
      precipitation_sum: [12.34, 15.8, 0.2, 8.7],
      wind_speed_10m_max: [6.4, 7.6, 5.2, 5.8],
    },
    hourly: {
      time: hourlyTimes,
      weather_code: hourlyCodes,
      temperature_2m: hourlyTemps,
      precipitation_probability: hourlyProbs,
      precipitation: hourlyPrecip,
      wind_speed_10m: hourlyWind,
    },
  };
}

describe('Okinawa Weather Client & Resolvers', () => {
  const p1Hotel = HOTELS.find((h) => h.phase === 1)!;
  const p2Hotel = HOTELS.find((h) => h.phase === 2)!;

  beforeEach(() => {
    resetWeatherCacheForTests();
  });

  afterEach(() => {
    resetWeatherCacheForTests();
    vi.unstubAllGlobals();
  });

  it('parses single times and range windows accurately', () => {
    expect(parseItemHourWindow('08:00')).toEqual({ startHour: 8, endHour: 8 });
    expect(parseItemHourWindow('11:55')).toEqual({ startHour: 12, endHour: 12 });
    expect(parseItemHourWindow('23:50')).toEqual({ startHour: 23, endHour: 23 });
    expect(parseItemHourWindow('14:30–17:45')).toEqual({ startHour: 14, endHour: 17 });
    expect(parseItemHourWindow('18:45–21:00')).toEqual({ startHour: 18, endHour: 20 });
    expect(parseItemHourWindow('09:00-17:10')).toEqual({ startHour: 9, endHour: 16 });
    expect(parseItemHourWindow('09:00–09:10')).toEqual({ startHour: 9, endHour: 9 });
    expect(parseItemHourWindow('')).toBeNull();
    expect(parseItemHourWindow('TBD')).toBeNull();
    expect(parseItemHourWindow('25:00')).toBeNull();
  });

  it('computes JST calendar day offsets cleanly across UTC boundaries', () => {
    // 2026-12-10 16:00 UTC === 2026-12-11 01:00 JST
    const nowMs = Date.UTC(2026, 11, 10, 16, 0, 0);
    expect(jstDayDiff('2026-12-10', nowMs)).toBe(-1);
    expect(jstDayDiff('2026-12-11', nowMs)).toBe(0);
    expect(jstDayDiff('2026-12-12', nowMs)).toBe(1);
    expect(jstDayDiff('2026-12-13', nowMs)).toBe(2);
    expect(jstDayDiff('2026-12-14', nowMs)).toBe(3);
  });

  it('resolves day and item weather regions across Phase 1 and Phase 2', () => {
    const day1 = ITINERARY_DAYS.find((d) => d.day === 1)!;
    const day2 = ITINERARY_DAYS.find((d) => d.day === 2)!;
    const day3 = ITINERARY_DAYS.find((d) => d.day === 3)!;
    const day5 = ITINERARY_DAYS.find((d) => d.day === 5)!;
    const day6 = ITINERARY_DAYS.find((d) => d.day === 6)!;
    const day8 = ITINERARY_DAYS.find((d) => d.day === 8)!;
    const day9 = ITINERARY_DAYS.find((d) => d.day === 9)!;

    expect(resolveDayWeatherRegion(day1, false, p1Hotel)).toBe('Central');
    expect(resolveDayWeatherRegion(day2, false, p1Hotel)).toBe('North');
    expect(resolveDayWeatherRegion(day3, false, p1Hotel)).toBe('North');
    expect(resolveDayWeatherRegion(day3, true, p1Hotel)).toBe('Central');
    expect(resolveDayWeatherRegion(day5, false, p1Hotel)).toBe('Central');
    expect(resolveDayWeatherRegion(day6, false, p2Hotel)).toBe('Naha');
    expect(resolveDayWeatherRegion(day8, false, p2Hotel)).toBe('Central');
    expect(resolveDayWeatherRegion(day9, false, p2Hotel)).toBe('Naha');

    const d1Land = day1.items.find((i) => i.id === 'd1-land')!;
    const d1Checkin = day1.items.find((i) => i.id === 'd1-checkin')!;
    const d1Wagyu = day1.items.find((i) => i.id === 'd1-wagyu')!;
    expect(resolveItemWeatherRegion(day1, d1Land, false, p1Hotel, p1Hotel, p2Hotel)).toBe('Naha');
    expect(resolveItemWeatherRegion(day1, d1Checkin, false, p1Hotel, p1Hotel, p2Hotel)).toBe('Central');
    expect(resolveItemWeatherRegion(day1, d1Wagyu, false, p1Hotel, p1Hotel, p2Hotel)).toBe('Central');
  });

  it('enforces 72-hour hourly horizon, hides past days, and aggregates multi-hour windows', async () => {
    const storage = createStorageMock();
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string | URL | Request) => {
        const str = String(url);
        const baseTemp = str.includes('26.6943') ? 22 : str.includes('26.4633') ? 24 : 25;
        return Promise.resolve(
          new Response(JSON.stringify(makeSampleOpenMeteoPayload(baseTemp)), { status: 200 })
        );
      })
    );

    // 2026-12-10 09:00 JST (Day 1)
    const day1NowMs = Date.UTC(2026, 11, 10, 0, 0, 0);
    const bundle: OkinawaWeatherBundle | null = await fetchOkinawaWeather({ nowMs: day1NowMs });
    expect(bundle).not.toBeNull();

    const day1 = ITINERARY_DAYS.find((d) => d.day === 1)!;
    const day2 = ITINERARY_DAYS.find((d) => d.day === 2)!;
    const day3 = ITINERARY_DAYS.find((d) => d.day === 3)!;
    const day4 = ITINERARY_DAYS.find((d) => d.day === 4)!;
    const day14 = ITINERARY_DAYS.find((d) => d.day === 14)!;

    expect(getDayWeather(bundle, day1, false, p1Hotel, day1NowMs)?.region).toBe('Central');
    expect(getDayWeather(bundle, day2, false, p1Hotel, day1NowMs)?.windMaxMs).toBe(8);
    expect(getDayWeather(bundle, day4, false, p1Hotel, day1NowMs)?.tempMaxC).toBe(26);

    // Day 2 Churaumi (14:30-17:45) spans hours 14..17; hour 16 has code 63 (Showers), 85% prob, 3.4 mm, 8.2 m/s
    const churaumiItem = day2.items.find((i) => i.id === 'd2-churaumi')!;
    const churaumiWeather = getItemHourlyWeather(
      bundle,
      day2,
      churaumiItem,
      false,
      p1Hotel,
      p1Hotel,
      p2Hotel,
      day1NowMs
    );
    expect(churaumiWeather).not.toBeNull();
    expect(churaumiWeather?.region).toBe('North');
    expect(churaumiWeather?.weatherCode).toBe(63);
    expect(churaumiWeather?.precipProb).toBe(85);
    expect(churaumiWeather?.precipMm).toBe(3.4);
    expect(churaumiWeather?.windMs).toBe(8);
    expect(churaumiWeather?.isNight).toBe(false);

    // Nighttime items set isNight = true
    const wagyuItem = day1.items.find((i) => i.id === 'd1-wagyu')!;
    const wagyuWeather = getItemHourlyWeather(
      bundle,
      day1,
      wagyuItem,
      false,
      p1Hotel,
      p1Hotel,
      p2Hotel,
      day1NowMs
    );
    expect(wagyuWeather?.isNight).toBe(true);

    // Day 3 (diff = 2) still gets hourly icons; Day 4 (diff = 3) returns daily only
    const day3First = day3.items[0];
    expect(
      getItemHourlyWeather(bundle, day3, day3First, false, p1Hotel, p1Hotel, p2Hotel, day1NowMs)
    ).not.toBeNull();
    const day4First = day4.items[0];
    expect(
      getItemHourlyWeather(bundle, day4, day4First, false, p1Hotel, p1Hotel, p2Hotel, day1NowMs)
    ).toBeNull();

    // Past days hide both daily and hourly weather (e.g., on Dec 15, Day 1 is in the past)
    const dec15NowMs = Date.UTC(2026, 11, 15, 0, 0, 0);
    expect(getDayWeather(bundle, day1, false, p1Hotel, dec15NowMs)).toBeNull();
    expect(
      getItemHourlyWeather(bundle, day1, wagyuItem, false, p1Hotel, p1Hotel, p2Hotel, dec15NowMs)
    ).toBeNull();

    // Day 14 wake-up at 05:00 when on Dec 22 (diff = 1) marks isNight = true if hourly data present
    const wakeItem = day14.items[0];
    expect(parseItemHourWindow(wakeItem.time)).toEqual({ startHour: 5, endHour: 5 });
  });

  it('caches weather to localStorage, deduplicates concurrent fetches, and falls back to stale cache offline', async () => {
    const storage = createStorageMock();
    vi.stubGlobal('localStorage', storage);

    let fetchCount = 0;
    const fetchMock = vi.fn(() => {
      fetchCount += 1;
      return Promise.resolve(
        new Response(JSON.stringify(makeSampleOpenMeteoPayload()), { status: 200 })
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const t0 = Date.UTC(2026, 11, 10, 0, 0, 0);
    // Concurrent calls share the same 3 region requests (1 per region)
    const [b1, b2] = await Promise.all([
      fetchOkinawaWeather({ nowMs: t0 }),
      fetchOkinawaWeather({ nowMs: t0 }),
    ]);
    expect(fetchCount).toBe(3);
    expect(b1).not.toBeNull();
    expect(b2).toBe(b1);
    expect(storage.setItem).toHaveBeenCalledWith(WEATHER_CACHE_KEY, expect.any(String));

    // Fresh cache (< 1h) does not re-fetch
    const b3 = await fetchOkinawaWeather({ nowMs: t0 + 10 * 60 * 1000 });
    expect(fetchCount).toBe(3);
    expect(b3?.fetchedAt).toBe(t0);

    // Force refresh bypasses TTL and updates fetchedAt
    const t1 = t0 + 10 * 60 * 1000;
    const b4 = await fetchOkinawaWeather({ force: true, nowMs: t1 });
    expect(fetchCount).toBe(6);
    expect(b4?.fetchedAt).toBe(t1);

    // Simulate network failure after TTL (>1h) but within stale fallback (<24h)
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('offline')))
    );
    const staleTime = t1 + CACHE_TTL_MS + 60_000;
    expect(getCachedOkinawaWeather(staleTime)?.isFresh).toBe(false);
    const fallback = await fetchOkinawaWeather({ nowMs: staleTime });
    expect(fallback).not.toBeNull();

    // Past MAX_STALE_MS (24h), stale cache expires
    const expiredTime = t1 + MAX_STALE_MS + 60_000;
    expect(getCachedOkinawaWeather(expiredTime)).toBeNull();
    expect(await fetchOkinawaWeather({ nowMs: expiredTime })).toBeNull();
  });
});
