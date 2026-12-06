import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchRoadRoute,
  getCachedRoadRoute,
  resetRoutingCacheForTests,
} from '../utils/routing';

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

describe('OSRM Routing Cache & Deduplication', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetRoutingCacheForTests();
  });

  afterEach(() => {
    resetRoutingCacheForTests();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('hydrates localStorage only once across repeated cache misses', () => {
    const storage = createStorageMock();
    vi.stubGlobal('localStorage', storage);

    expect(getCachedRoadRoute([[26.2, 127.6], [26.3, 127.7]])).toBeNull();
    expect(getCachedRoadRoute([[26.3, 127.7], [26.4, 127.8]])).toBeNull();
    expect(getCachedRoadRoute([[26.4, 127.8], [26.5, 127.9]])).toBeNull();

    expect(storage.getItem).toHaveBeenCalledTimes(1);
  });

  it('deduplicates concurrent fetches and survives partial caller cancellation', async () => {
    const storage = createStorageMock();
    vi.stubGlobal('localStorage', storage);

    let resolveFetch!: (value: Response) => void;
    const fetchMock = vi.fn(
      (_input: string | URL | Request, _init?: RequestInit) =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    const waypoints: [number, number][] = [
      [26.2048, 127.6459],
      [26.4633, 127.8166],
    ];

    const c1 = new AbortController();
    const c2 = new AbortController();

    const p1 = fetchRoadRoute(waypoints, c1.signal);
    const p2 = fetchRoadRoute(waypoints, c2.signal);

    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Cancel first caller; second caller must still receive the route
    c1.abort();
    expect(await p1).toBeNull();

    const mockBody = {
      code: 'Ok',
      routes: [
        {
          duration: 2400,
          distance: 35000,
          geometry: {
            coordinates: [
              [127.6459, 26.2048],
              [127.8166, 26.4633],
            ],
          },
          legs: [
            {
              duration: 2400,
              distance: 35000,
              steps: [
                {
                  geometry: {
                    coordinates: [
                      [127.6459, 26.2048],
                      [127.8166, 26.4633],
                    ],
                  },
                },
              ],
            },
          ],
        },
      ],
    };

    resolveFetch(
      new Response(JSON.stringify(mockBody), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const r2 = await p2;
    expect(r2).not.toBeNull();
    expect(r2?.totalDurationMinutes).toBe(40);
    expect(r2?.totalDistanceKm).toBe(35);

    // Debounced flush writes to localStorage
    vi.advanceTimersByTime(350);
    expect(storage.setItem).toHaveBeenCalledTimes(1);
  });

  it('evicts least-recently-used entries when exceeding 60 routes', async () => {
    const storage = createStorageMock();
    vi.stubGlobal('localStorage', storage);

    const fetchMock = vi.fn((url: string | URL | Request) => {
      const str = String(url);
      return Promise.resolve(
        new Response(
          JSON.stringify({
            code: 'Ok',
            routes: [
              {
                duration: 600,
                distance: 5000,
                geometry: {
                  coordinates: [
                    [127.6, 26.2],
                    [127.7, 26.3],
                  ],
                },
                legs: [{ duration: 600, distance: 5000 }],
              },
            ],
            _url: str,
          }),
          { status: 200 }
        )
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const pair = (i: number): [number, number][] => [
      [26.0 + i * 0.01, 127.6],
      [26.0 + i * 0.01, 127.7],
    ];

    for (let i = 0; i < 60; i++) {
      await fetchRoadRoute(pair(i));
    }

    // Touch pair(0) so pair(1) becomes the LRU entry
    expect(getCachedRoadRoute(pair(0))).not.toBeNull();

    // Adding a 61st route should evict pair(1), keeping pair(0)
    await fetchRoadRoute(pair(60));
    expect(getCachedRoadRoute(pair(0))).not.toBeNull();
    expect(getCachedRoadRoute(pair(1))).toBeNull();
  });
});
