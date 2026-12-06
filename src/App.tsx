import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bed,
  Calculator,
  CalendarBlank,
  CheckSquare,
  Coffee,
} from '@phosphor-icons/react';
import { ChecklistTab, type ChecklistState } from './components/ChecklistTab';
import { FoodTeaTab } from './components/FoodTeaTab';
import { Header } from './components/Header';
import { HotelsTab } from './components/HotelsTab';
import { ItineraryTab } from './components/ItineraryTab';
import { MapPanel } from './components/MapPanel';
import { MatrixTab } from './components/MatrixTab';
import { HOTELS } from './data/hotels';
import { POI_BY_ID } from './data/pois';
import { CAR_RENTAL_OPTIONS } from './data/rentals';
import type {
  ActiveRoute,
  BasemapId,
  Currency,
  ItineraryItemStatus,
  MapCategory,
  ResolvedRoadTime,
  SidebarTab,
} from './data/types';

const STORAGE_KEY = 'okinawa-2026-planner-v1';

const ALL_MAP_CATEGORIES: MapCategory[] = [
  'hotels',
  'sight',
  'shop',
  'matcha',
  'food',
  'transit',
];

interface PersistedState {
  currency: Currency;
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  selectedCarId: string;
  phase1BreakfastMornings: number;
  phase2BreakfastMornings: number;
  visitedIds: string[];
  itineraryStatus: Record<string, ItineraryItemStatus>;
  checklist: ChecklistState;
}

const DEFAULT_PERSISTED: PersistedState = {
  currency: 'SGD',
  selectedPhase1Id: 'P1',
  selectedPhase2Id: 'N2',
  selectedCarId: 'orix-sa-asahibashi',
  phase1BreakfastMornings: 2,
  phase2BreakfastMornings: 3,
  visitedIds: [],
  itineraryStatus: {},
  checklist: { checked: {}, notes: {} },
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validP1 = HOTELS.some((h) => h.phase === 1 && h.id === parsed.selectedPhase1Id)
      ? parsed.selectedPhase1Id!
      : DEFAULT_PERSISTED.selectedPhase1Id;
    const validP2 = HOTELS.some((h) => h.phase === 2 && h.id === parsed.selectedPhase2Id)
      ? parsed.selectedPhase2Id!
      : DEFAULT_PERSISTED.selectedPhase2Id;
    const validCar = CAR_RENTAL_OPTIONS.some((c) => c.id === parsed.selectedCarId)
      ? parsed.selectedCarId!
      : DEFAULT_PERSISTED.selectedCarId;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      selectedPhase1Id: validP1,
      selectedPhase2Id: validP2,
      selectedCarId: validCar,
      phase1BreakfastMornings: Math.min(
        4,
        Math.max(0, parsed.phase1BreakfastMornings ?? DEFAULT_PERSISTED.phase1BreakfastMornings)
      ),
      phase2BreakfastMornings: Math.min(
        8,
        Math.max(0, parsed.phase2BreakfastMornings ?? DEFAULT_PERSISTED.phase2BreakfastMornings)
      ),
      itineraryStatus: parsed.itineraryStatus ?? {},
      checklist: {
        checked: parsed.checklist?.checked ?? {},
        notes: parsed.checklist?.notes ?? {},
      },
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export function App() {
  const [persisted, setPersisted] = useState<PersistedState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<SidebarTab>('itinerary');
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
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

  useEffect(() => {
    if (sidebarScrollRef.current) {
      sidebarScrollRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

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

  const handleShowRoute = useCallback(
    (
      route: ActiveRoute,
      coords?: [number, number],
      focusId?: string,
      options?: { preserveMobileView?: boolean }
    ) => {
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
      const parsed = JSON.parse(jsonText) as Partial<PersistedState>;
      setPersisted((prev) => ({
        ...prev,
        ...parsed,
        checklist: {
          checked: parsed.checklist?.checked ?? prev.checklist.checked,
          notes: parsed.checklist?.notes ?? prev.checklist.notes,
        },
      }));
      showToast('Imported trip backup JSON');
    } catch {
      showToast('Invalid JSON backup file');
    }
  };

  const tabs: Array<{ id: SidebarTab; label: string; icon: typeof Bed }> = [
    { id: 'itinerary', label: '14-Day', icon: CalendarBlank },
    { id: 'food', label: 'Food & Tea', icon: Coffee },
    { id: 'hotels', label: 'Hotels', icon: Bed },
    { id: 'matrix', label: 'Matrix', icon: Calculator },
    { id: 'checklist', label: 'Checklist', icon: CheckSquare },
  ];

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#F5F6F3] text-[#0F1E28]">
      <Header
        currency={persisted.currency}
        onCurrencyChange={(currency) => setPersisted((p) => ({ ...p, currency }))}
        mobileView={mobileView}
        onMobileViewChange={setMobileView}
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
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 border-b-2 px-1 py-2.5 text-[13px] transition-surface cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-[#0F1E28] font-semibold text-[#0F1E28]'
                      : 'border-transparent font-medium text-[#4A5A66] hover:text-[#0F1E28]'
                  }`}
                >
                  <Icon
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
          <div ref={sidebarScrollRef} className="editorial-scroll scroll-pt-4 min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <div key={activeTab} className="tab-panel-enter">
              {activeTab === 'hotels' && (
                <HotelsTab
                  currency={persisted.currency}
                  selectedPhase1Id={persisted.selectedPhase1Id}
                  selectedPhase2Id={persisted.selectedPhase2Id}
                  roadTimes={roadTimes}
                  onRoadTimesResolved={handleRoadTimesResolved}
                  onSelectBaseHotel={(phase, id) =>
                    setPersisted((p) =>
                      phase === 1 ? { ...p, selectedPhase1Id: id } : { ...p, selectedPhase2Id: id }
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
          <MapPanel
            currency={persisted.currency}
            activeCategories={activeCategories}
            onToggleCategory={handleToggleCategory}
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
