import { Suspense, lazy, useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Bed, Calculator, CalendarBlank, CheckSquare, Coffee, type Icon } from './components/icons';
import { Header } from './components/Header';
import { ItineraryTab } from './components/ItineraryTab';
import { HOTELS } from './data/hotels';
import { POI_BY_ID } from './data/pois';
import type {
  ActiveRoute,
  BasemapId,
  MapCategory,
  ResolvedRoadTime,
  SidebarTab,
} from './data/types';
import {
  STORAGE_KEY,
  loadInitialState,
  parseImportedState,
  type PersistedState,
} from './utils/persistence';

const FoodTeaTab = lazy(() => import('./components/FoodTeaTab'));
const HotelsTab = lazy(() => import('./components/HotelsTab'));
const MatrixTab = lazy(() => import('./components/MatrixTab'));
const ChecklistTab = lazy(() => import('./components/ChecklistTab'));
const MapPanel = lazy(() => import('./components/MapPanel'));

const ALL_MAP_CATEGORIES: MapCategory[] = [
  'hotels',
  'sight',
  'shop',
  'matcha',
  'food',
  'transit',
];

const VALID_TABS: readonly SidebarTab[] = ['itinerary', 'food', 'hotels', 'matrix', 'checklist'];

function parseTabFromHash(hash: string): SidebarTab | null {
  const cleaned = hash.replace(/^#/, '').trim().toLowerCase();
  if ((VALID_TABS as readonly string[]).includes(cleaned)) {
    return cleaned as SidebarTab;
  }
  return null;
}

function getInitialTab(): SidebarTab {
  if (typeof window === 'undefined') return 'itinerary';
  return parseTabFromHash(window.location.hash) ?? 'itinerary';
}

function TabLoadingFallback() {
  return (
    <div className="rounded-lg border border-[#DCDFD9] bg-white p-6 text-center text-[13px] text-[#4A5A66]">
      Loading section...
    </div>
  );
}

function MapLoadingFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#DDE3E0] text-[13px] font-medium text-[#2E3E49]">
      Loading interactive map...
    </div>
  );
}

export function App() {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadInitialState());
  const [activeTab, setActiveTab] = useState<SidebarTab>(getInitialTab);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [shouldMountMap, setShouldMountMap] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [activeCategories, setActiveCategories] = useState<MapCategory[]>(ALL_MAP_CATEGORIES);
  const [basemap, setBasemap] = useState<BasemapId>('esri-street');
  const [activeRoute, setActiveRoute] = useState<ActiveRoute | null>(null);
  const [focusTarget, setFocusTarget] = useState<{
    coords: [number, number];
    id: string;
    zoom?: number;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [roadTimes, setRoadTimes] = useState<Record<string, ResolvedRoadTime>>({});

  const toastTimerRef = useRef<number | null>(null);
  const flightCardRef = useRef<HTMLDivElement | null>(null);
  const sidebarScrollRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Record<SidebarTab, HTMLButtonElement | null>>({
    itinerary: null,
    food: null,
    hotels: null,
    matrix: null,
    checklist: null,
  });
  const latestPersistedRef = useRef(persisted);
  latestPersistedRef.current = persisted;

  useEffect(() => {
    if (sidebarScrollRef.current) {
      sidebarScrollRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  // Sync URL hash with active tab
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const expectedHash = `#${activeTab}`;
    if (window.location.hash !== expectedHash) {
      window.history.replaceState(null, '', expectedHash);
    }
  }, [activeTab]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleHashChange = () => {
      const next = parseTabFromHash(window.location.hash);
      if (next) {
        setActiveTab(next);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Debounced localStorage persistence + immediate pagehide flush
  useEffect(() => {
    const flush = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(latestPersistedRef.current));
      } catch {
        // Ignore storage quota errors
      }
    };

    const timerId = window.setTimeout(flush, 250);
    window.addEventListener('pagehide', flush);

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('pagehide', flush);
    };
  }, [persisted]);

  // Mount MapPanel on mobile when switched to map, routing starts, or browser is idle
  useEffect(() => {
    if (shouldMountMap) return;
    if (mobileView === 'map' || activeRoute !== null) {
      setShouldMountMap(true);
      return;
    }
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const idleId = win.requestIdleCallback(() => setShouldMountMap(true), { timeout: 1500 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => setShouldMountMap(true), 1200);
    return () => window.clearTimeout(timer);
  }, [shouldMountMap, mobileView, activeRoute]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3200);
  }, []);

  const handleToggleCategory = useCallback((cat: MapCategory) => {
    setActiveCategories((prev) => {
      if (prev.length === ALL_MAP_CATEGORIES.length) {
        return [cat];
      }
      if (prev.includes(cat)) {
        const next = prev.filter((item) => item !== cat);
        return next.length === 0 ? ALL_MAP_CATEGORIES : next;
      }
      return [...prev, cat];
    });
  }, []);

  const handleFocusCategory = useCallback((cat: MapCategory) => {
    setActiveCategories([cat]);
  }, []);

  const handleResetCategories = useCallback(() => {
    setActiveCategories(ALL_MAP_CATEGORIES);
  }, []);

  const handleShowRoute = useCallback(
    (
      route: ActiveRoute,
      coords?: [number, number],
      focusId?: string,
      options?: { preserveMobileView?: boolean }
    ) => {
      setShouldMountMap(true);
      setActiveRoute(route);
      if (coords && focusId) {
        const focusLayer: MapCategory | undefined = HOTELS.some((h) => h.id === focusId)
          ? 'hotels'
          : POI_BY_ID[focusId]?.category;
        if (focusLayer) {
          setActiveCategories((prev) =>
            prev.includes(focusLayer) ? prev : [...prev, focusLayer]
          );
        }
        setFocusTarget({ coords, id: focusId, zoom: route.kind === 'hotel-all' ? 12 : 14 });
      } else {
        setFocusTarget(null);
      }
      if (
        !options?.preserveMobileView &&
        typeof window !== 'undefined' &&
        window.innerWidth < 1024 &&
        route.kind !== 'hotel-all'
      ) {
        setMobileView('map');
      }
    },
    []
  );

  const handleRoadTimesResolved = useCallback((updates: Record<string, ResolvedRoadTime>) => {
    setRoadTimes((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const [key, val] of Object.entries(updates)) {
        const existing = prev[key];
        if (
          !existing ||
          existing.minutes !== val.minutes ||
          Math.abs(existing.distanceKm - val.distanceKm) > 0.05
        ) {
          next[key] = val;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const handleJumpToFlights = () => {
    setActiveTab('itinerary');
    setMobileView('list');
    setTimeout(() => {
      flightCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleExportState = () => {
    const blob = new Blob([JSON.stringify(persisted, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'okinawa-2026-trip-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported trip backup JSON');
  };

  const handleImportState = (jsonText: string) => {
    try {
      const sanitized = parseImportedState(jsonText, persisted);
      setPersisted(sanitized);
      showToast('Imported trip backup JSON');
    } catch {
      showToast('Invalid JSON backup file');
    }
  };

  const tabs: Array<{ id: SidebarTab; label: string; icon: Icon }> = [
    { id: 'itinerary', label: '14-Day', icon: CalendarBlank },
    { id: 'food', label: 'Food & Tea', icon: Coffee },
    { id: 'hotels', label: 'Hotels', icon: Bed },
    { id: 'matrix', label: 'Matrix', icon: Calculator },
    { id: 'checklist', label: 'Checklist', icon: CheckSquare },
  ];

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentId: SidebarTab) => {
    const idx = tabs.findIndex((t) => t.id === currentId);
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = tabs[nextIdx].id;
    setActiveTab(nextTab);
    tabButtonRefs.current[nextTab]?.focus();
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#F5F6F3] text-[#0F1E28]">
      <Header
        currency={persisted.currency}
        onCurrencyChange={(currency) => setPersisted((p) => ({ ...p, currency }))}
        mobileView={mobileView}
        onMobileViewChange={(view) => {
          if (view === 'map') setShouldMountMap(true);
          setMobileView(view);
        }}
        onJumpToFlights={handleJumpToFlights}
        selectedPhase1Id={persisted.selectedPhase1Id}
        selectedPhase2Id={persisted.selectedPhase2Id}
        onJumpToMatrix={() => {
          setActiveTab('matrix');
          setMobileView('list');
        }}
      />

      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside
          aria-label="Trip planning sidebar"
          className={`${
            mobileView === 'list' ? 'flex' : 'hidden'
          } lg:flex h-full w-full lg:w-[490px] xl:w-[520px] shrink-0 flex-col border-r border-[#DCDFD9] bg-[#F5F6F3]`}
        >
          {/* 5-Tab Navigation Bar */}
          <nav
            aria-label="Planner sections"
            role="tablist"
            className="grid grid-cols-5 shrink-0 border-b border-[#DCDFD9] bg-white px-2"
          >
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabButtonRefs.current[tab.id] = el;
                  }}
                  id={`planner-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`planner-panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 border-b-2 px-1 py-2.5 text-[13px] transition-surface cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-[#0F1E28] font-semibold text-[#0F1E28]'
                      : 'border-transparent font-medium text-[#4A5A66] hover:text-[#0F1E28]'
                  }`}
                >
                  <TabIcon
                    size={14}
                    weight={isActive ? 'fill' : 'regular'}
                    aria-hidden="true"
                    className="hidden sm:inline shrink-0"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Scrollable Tab Content */}
          <div
            ref={sidebarScrollRef}
            className="editorial-scroll scroll-pt-4 min-h-0 flex-1 overflow-y-auto px-4 py-4"
          >
            <div
              key={activeTab}
              id={`planner-panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`planner-tab-${activeTab}`}
              className="tab-panel-enter"
            >
              <Suspense fallback={<TabLoadingFallback />}>
                {activeTab === 'hotels' && (
                  <HotelsTab
                    currency={persisted.currency}
                    selectedPhase1Id={persisted.selectedPhase1Id}
                    selectedPhase2Id={persisted.selectedPhase2Id}
                    roadTimes={roadTimes}
                    onRoadTimesResolved={handleRoadTimesResolved}
                    onSelectBaseHotel={(phase, id) =>
                      setPersisted((p) =>
                        phase === 1
                          ? { ...p, selectedPhase1Id: id }
                          : { ...p, selectedPhase2Id: id }
                      )
                    }
                    onShowRoute={handleShowRoute}
                    onNotify={showToast}
                  />
                )}

                {activeTab === 'itinerary' && (
                  <ItineraryTab
                    selectedPhase1Id={persisted.selectedPhase1Id}
                    selectedPhase2Id={persisted.selectedPhase2Id}
                    roadTimes={roadTimes}
                    activeRouteKind={activeRoute?.kind ?? null}
                    itineraryStatus={persisted.itineraryStatus}
                    onSetItemStatus={(itemId, nextStatus) =>
                      setPersisted((p) => {
                        const nextMap = { ...p.itineraryStatus };
                        if (nextStatus === null) {
                          delete nextMap[itemId];
                        } else {
                          nextMap[itemId] = nextStatus;
                        }
                        return { ...p, itineraryStatus: nextMap };
                      })
                    }
                    onResetItineraryStatus={() => {
                      setPersisted((p) => ({ ...p, itineraryStatus: {} }));
                      showToast('Reset itinerary progress');
                    }}
                    onShowRoute={handleShowRoute}
                    flightCardRef={flightCardRef}
                  />
                )}

                {activeTab === 'food' && (
                  <FoodTeaTab
                    selectedPhase1Id={persisted.selectedPhase1Id}
                    selectedPhase2Id={persisted.selectedPhase2Id}
                    roadTimes={roadTimes}
                    visitedIds={persisted.visitedIds}
                    onToggleVisited={(poiId) =>
                      setPersisted((p) => ({
                        ...p,
                        visitedIds: p.visitedIds.includes(poiId)
                          ? p.visitedIds.filter((x) => x !== poiId)
                          : [...p.visitedIds, poiId],
                      }))
                    }
                    onShowRoute={handleShowRoute}
                    onNotify={showToast}
                  />
                )}

                {activeTab === 'matrix' && (
                  <MatrixTab
                    currency={persisted.currency}
                    selectedPhase1Id={persisted.selectedPhase1Id}
                    selectedPhase2Id={persisted.selectedPhase2Id}
                    onSelectPhase1={(id) => setPersisted((p) => ({ ...p, selectedPhase1Id: id }))}
                    onSelectPhase2={(id) => setPersisted((p) => ({ ...p, selectedPhase2Id: id }))}
                    selectedCarId={persisted.selectedCarId}
                    onSelectCar={(id) => setPersisted((p) => ({ ...p, selectedCarId: id }))}
                    phase1BreakfastMornings={persisted.phase1BreakfastMornings}
                    phase2BreakfastMornings={persisted.phase2BreakfastMornings}
                    onChangePhase1Breakfast={(n) =>
                      setPersisted((p) => ({ ...p, phase1BreakfastMornings: n }))
                    }
                    onChangePhase2Breakfast={(n) =>
                      setPersisted((p) => ({ ...p, phase2BreakfastMornings: n }))
                    }
                    roadTimes={roadTimes}
                  />
                )}

                {activeTab === 'checklist' && (
                  <ChecklistTab
                    checklistState={persisted.checklist}
                    onToggleItem={(id) =>
                      setPersisted((p) => ({
                        ...p,
                        checklist: {
                          ...p.checklist,
                          checked: {
                            ...p.checklist.checked,
                            [id]: !p.checklist.checked[id],
                          },
                        },
                      }))
                    }
                    onUpdateNote={(id, note) =>
                      setPersisted((p) => ({
                        ...p,
                        checklist: {
                          ...p.checklist,
                          notes: {
                            ...p.checklist.notes,
                            [id]: note,
                          },
                        },
                      }))
                    }
                    onExportState={handleExportState}
                    onImportState={handleImportState}
                  />
                )}
              </Suspense>
            </div>
          </div>
        </aside>

        {/* Right Interactive Map */}
        <section
          aria-label="Interactive Okinawa map"
          className={`${
            mobileView === 'map' ? 'flex' : 'hidden'
          } lg:flex min-w-0 flex-1 h-full`}
        >
          {shouldMountMap ? (
            <Suspense fallback={<MapLoadingFallback />}>
              <MapPanel
                currency={persisted.currency}
                activeCategories={activeCategories}
                onToggleCategory={handleToggleCategory}
                onFocusCategory={handleFocusCategory}
                onResetCategories={handleResetCategories}
                basemap={basemap}
                onBasemapChange={setBasemap}
                activeRoute={activeRoute}
                onClearRoute={() => setActiveRoute(null)}
                focusTarget={focusTarget}
                selectedPhase1Id={persisted.selectedPhase1Id}
                selectedPhase2Id={persisted.selectedPhase2Id}
                isVisibleOnMobile={mobileView === 'map'}
                onRoadTimesResolved={handleRoadTimesResolved}
                onNotify={showToast}
              />
            </Suspense>
          ) : (
            <MapLoadingFallback />
          )}
        </section>

        {/* Clean Toast Notification (clear of Leaflet bottomright zoom controls) */}
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 lg:left-auto lg:right-14 lg:translate-x-0 z-[900] rounded-lg border border-[#243847] bg-[#0F1E28] px-3.5 py-2 text-[13px] font-medium text-[#F5F6F3] shadow-[0_10px_28px_rgba(15,30,40,0.22)] whitespace-nowrap"
          >
            {toastMsg}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
