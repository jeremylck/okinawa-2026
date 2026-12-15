import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { ArrowsOutSimple, X } from './icons';
import { HOTELS } from '../data/hotels';
import { POIS } from '../data/pois';
import type { ActiveRoute, BasemapId, Currency, MapCategory, ResolvedRoadTime } from '../data/types';
import { buildCurvedArc, formatDuration } from '../utils/format';
import { fetchRoadRoute, makeRoutePairKey, type RoadLeg } from '../utils/routing';
import {
  BASEMAPS,
  FILTER_OPTIONS,
  buildHotelMarkerIcon,
  buildHotelPopupHtml,
  buildPoiMarkerIcon,
  buildPoiPopupHtml,
} from './map/mapTemplates';
import {
  RouteDrawerCard,
  type RouteLegDisplay,
  type RouteSelection,
} from './map/RouteDrawerCard';

interface MapPanelProps {
  currency: Currency;
  activeCategories: MapCategory[];
  onToggleCategory: (cat: MapCategory) => void;
  onFocusCategory: (cat: MapCategory) => void;
  onResetCategories: () => void;
  basemap: BasemapId;
  onBasemapChange: (bm: BasemapId) => void;
  activeRoute: ActiveRoute | null;
  onClearRoute: () => void;
  focusTarget: { coords: [number, number]; id: string; zoom?: number } | null;
  selectedPhase1Id: string;
  selectedPhase2Id: string;
  isVisibleOnMobile: boolean;
  onRoadTimesResolved: (updates: Record<string, ResolvedRoadTime>) => void;
  onNotify: (msg: string) => void;
}

interface MarkerEntry {
  id: string;
  category: MapCategory;
  marker: L.Marker;
  baseZIndex: number;
}

interface RenderedRouteLeg {
  coords: [number, number][];
  durationMinutes: number;
  distanceKm?: number;
  isRoadVerified: boolean;
  mode?: 'drive' | 'walk' | 'rail' | 'taxi';
}

const OKINAWA_CENTER: [number, number] = [26.43, 127.8];
const OKINAWA_ZOOM = 10;

function isMapReadyVisible(map: L.Map): boolean {
  const el = map.getContainer();
  return Boolean(el && el.clientWidth >= 50 && el.clientHeight >= 50);
}

export function MapPanel({
  currency,
  activeCategories,
  onToggleCategory,
  onFocusCategory,
  onResetCategories,
  basemap,
  onBasemapChange,
  activeRoute,
  onClearRoute,
  focusTarget,
  selectedPhase1Id,
  selectedPhase2Id,
  isVisibleOnMobile,
  onRoadTimesResolved,
  onNotify,
}: MapPanelProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const routeCardRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerEntriesRef = useRef<MarkerEntry[]>([]);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Record<string, L.Marker>>({});
  const pendingBoundsRef = useRef<{ bounds: L.LatLngBounds; maxZoom: number } | null>(null);
  const pendingFocusRef = useRef<{ coords: [number, number]; id: string; zoom: number } | null>(
    null
  );
  const popupTimerRef = useRef<number | null>(null);
  const activeRouteRef = useRef<ActiveRoute | null>(activeRoute);
  activeRouteRef.current = activeRoute;

  const initialBasemapRef = useRef(basemap);
  const initialCurrencyRef = useRef(currency);
  const initialSelectedP1Ref = useRef(selectedPhase1Id);
  const initialSelectedP2Ref = useRef(selectedPhase2Id);
  const initialActiveCategoriesRef = useRef(activeCategories);

  const basemapMenuRef = useRef<HTMLDivElement | null>(null);
  const [basemapMenuOpen, setBasemapMenuOpen] = useState(false);
  const [routeMeta, setRouteMeta] = useState<{
    loading: boolean;
    summaryOverride: string | null;
  }>({ loading: false, summaryOverride: null });
  const [renderedLegs, setRenderedLegs] = useState<RenderedRouteLeg[]>([]);
  const renderedLegsRef = useRef<RenderedRouteLeg[]>(renderedLegs);
  renderedLegsRef.current = renderedLegs;

  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false);
  const [routeSelection, setRouteSelection] = useState<RouteSelection>(null);
  const routeSelectionRef = useRef<RouteSelection>(routeSelection);
  routeSelectionRef.current = routeSelection;

  const [showAllPins, setShowAllPins] = useState(false);
  const prevRouteTitleRef = useRef<string | null>(null);

  const hasScopedIds = Boolean(activeRoute?.scopedMarkerIds && activeRoute.scopedMarkerIds.length > 0);
  const useDayScope = hasScopedIds && !showAllPins;
  const scopedMarkerSet = useMemo(
    () => (hasScopedIds && activeRoute?.scopedMarkerIds ? new Set(activeRoute.scopedMarkerIds) : null),
    [hasScopedIds, activeRoute]
  );

  // Reset day scope, selection, and collapse drawer when switching routes
  useEffect(() => {
    if (popupTimerRef.current) {
      window.clearTimeout(popupTimerRef.current);
      popupTimerRef.current = null;
    }
    const nextTitle = activeRoute?.title ?? null;
    if (nextTitle !== prevRouteTitleRef.current) {
      setIsDrawerExpanded(false);
      prevRouteTitleRef.current = nextTitle;
    }
    setRouteSelection(null);
    routeSelectionRef.current = null;
    setShowAllPins(false);
  }, [activeRoute]);

  const safeFitBounds = useCallback(
    (map: L.Map, bounds: L.LatLngBounds, animate = true, maxZoom = 14): boolean => {
      if (!bounds.isValid()) return false;
      if (!isMapReadyVisible(map)) {
        pendingBoundsRef.current = { bounds, maxZoom };
        return false;
      }
      map.invalidateSize({ animate: false });
      const size = map.getSize();
      if (size.x < 50 || size.y < 50) {
        pendingBoundsRef.current = { bounds, maxZoom };
        return false;
      }

      const basePad = Math.max(20, Math.min(54, Math.floor(Math.min(size.x, size.y) * 0.13)));
      let padLeft = basePad;
      const padRight = basePad;
      const topBarHeight = topBarRef.current?.getBoundingClientRect().height ?? 44;
      const padTop = Math.max(basePad, Math.min(Math.ceil(topBarHeight) + 28, Math.floor(size.y * 0.3)));
      let padBottom = basePad;

      const cardEl = routeCardRef.current;
      if (cardEl && activeRouteRef.current) {
        const rect = cardEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (size.x < 640) {
            padBottom = Math.max(
              padBottom,
              Math.min(Math.ceil(rect.height) + 24, Math.floor(size.y * 0.5))
            );
          } else if (rect.height > 130 && size.x > rect.width + 220) {
            padLeft = Math.max(
              padLeft,
              Math.min(Math.ceil(rect.width) + 28, Math.floor(size.x * 0.45))
            );
          } else {
            padBottom = Math.max(
              padBottom,
              Math.min(Math.ceil(rect.height) + 24, Math.floor(size.y * 0.28))
            );
          }
        }
      }

      // Ensure valid inner viewport for fitBounds
      if (padLeft + padRight > size.x - 60) {
        padLeft = basePad;
      }
      if (padTop + padBottom > size.y - 60) {
        padBottom = basePad;
      }

      pendingBoundsRef.current = null;
      map.fitBounds(bounds, {
        paddingTopLeft: [padLeft, padTop],
        paddingBottomRight: [padRight, padBottom],
        maxZoom,
        animate,
      });
      return true;
    },
    []
  );

  const flyToAvoidingCard = useCallback(
    (map: L.Map, coords: [number, number], targetZoom = 15, leavePopupRoom = true) => {
      if (!isMapReadyVisible(map)) return;
      map.invalidateSize({ animate: false });
      const size = map.getSize();
      const topBarHeight = topBarRef.current?.getBoundingClientRect().height ?? 44;

      // Desired screen offset (dx, dy) of the target marker from container center
      let dx = 0;
      let dy = leavePopupRoom ? Math.min(82, Math.floor(size.y * 0.12)) : 0;

      const cardEl = routeCardRef.current;
      if (cardEl && activeRouteRef.current) {
        const rect = cardEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (size.x < 640) {
            // Card spans the bottom on mobile; place marker above card while leaving top room
            const bottomOcc = Math.min(rect.height + 20, size.y * 0.5);
            const openMidY = (topBarHeight + 24 + (size.y - bottomOcc)) / 2;
            dy = Math.round(openMidY - size.y / 2 + (leavePopupRoom ? 36 : 0));
          } else if (rect.height > 130 && size.x > rect.width + 240) {
            // Expanded card sits on the left on desktop; center marker in the open right canvas
            const leftOcc = Math.min(rect.width + 28, size.x * 0.45);
            dx = Math.round(leftOcc / 2);
            const openMidY = (topBarHeight + 24 + size.y) / 2;
            dy = Math.round(openMidY - size.y / 2 + (leavePopupRoom ? 64 : 0));
          }
        }
      }

      const targetPx = map.project(coords, targetZoom);
      const centerLatLng = map.unproject(L.point(targetPx.x - dx, targetPx.y - dy), targetZoom);
      map.flyTo(centerLatLng, targetZoom, { duration: 0.45 });
    },
    []
  );

  const flushPendingCamera = useCallback(
    (map: L.Map) => {
      if (!isMapReadyVisible(map)) return;
      map.invalidateSize({ animate: false });
      const hadPendingBounds = Boolean(pendingBoundsRef.current);
      if (pendingBoundsRef.current) {
        const { bounds, maxZoom } = pendingBoundsRef.current;
        pendingBoundsRef.current = null;
        safeFitBounds(map, bounds, false, maxZoom);
      }
      if (pendingFocusRef.current) {
        const f = pendingFocusRef.current;
        pendingFocusRef.current = null;
        if (!hadPendingBounds && !activeRouteRef.current) {
          map.flyTo(f.coords, f.zoom, { duration: 0.45 });
        }
        const marker = markerMapRef.current[f.id];
        if (marker) {
          window.setTimeout(() => {
            if (isMapReadyVisible(map)) {
              marker.openPopup();
            }
          }, 220);
        }
      }
    },
    [safeFitBounds]
  );

  // Initialize Leaflet map and static marker pool once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: OKINAWA_CENTER,
      zoom: OKINAWA_ZOOM,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const bm = BASEMAPS[initialBasemapRef.current];
    const tileLayer = L.tileLayer(bm.url, {
      attribution: bm.attribution,
      maxZoom: bm.maxZoom,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    const routesLayer = L.layerGroup().addTo(map);

    const markers: Record<string, L.Marker> = {};
    const entries: MarkerEntry[] = [];
    const initialScopedSet =
      activeRouteRef.current?.scopedMarkerIds && activeRouteRef.current.scopedMarkerIds.length > 0
        ? new Set(activeRouteRef.current.scopedMarkerIds)
        : null;

    HOTELS.forEach((hotel) => {
      const isActiveBase =
        hotel.id === initialSelectedP1Ref.current || hotel.id === initialSelectedP2Ref.current;
      const baseZIndex = hotel.isTopPick ? 300 : 200;
      const marker = L.marker(hotel.coords, {
        icon: buildHotelMarkerIcon(hotel, isActiveBase),
        zIndexOffset: baseZIndex,
      }).bindPopup(buildHotelPopupHtml(hotel, initialCurrencyRef.current), {
        autoPanPaddingTopLeft: L.point(12, 138),
      });

      const shouldShow = initialScopedSet
        ? initialScopedSet.has(hotel.id)
        : initialActiveCategoriesRef.current.includes('hotels');
      if (shouldShow) {
        markersLayer.addLayer(marker);
      }

      markers[hotel.id] = marker;
      entries.push({ id: hotel.id, category: 'hotels', marker, baseZIndex });
    });

    POIS.forEach((poi) => {
      const baseZIndex = 50;
      const marker = L.marker(poi.coords, {
        icon: buildPoiMarkerIcon(poi),
        zIndexOffset: baseZIndex,
      }).bindPopup(buildPoiPopupHtml(poi), { autoPanPaddingTopLeft: L.point(12, 138) });

      const shouldShow = initialScopedSet
        ? initialScopedSet.has(poi.id)
        : initialActiveCategoriesRef.current.includes(poi.category);
      if (shouldShow) {
        markersLayer.addLayer(marker);
      }

      markers[poi.id] = marker;
      entries.push({ id: poi.id, category: poi.category, marker, baseZIndex });
    });

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersLayer;
    markerEntriesRef.current = entries;
    routesLayerRef.current = routesLayer;
    markerMapRef.current = markers;

    const ro = new ResizeObserver(() => {
      if (isMapReadyVisible(map)) {
        requestAnimationFrame(() => flushPendingCamera(map));
      }
    });
    ro.observe(container);

    return () => {
      if (popupTimerRef.current) {
        window.clearTimeout(popupTimerRef.current);
        popupTimerRef.current = null;
      }
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      markerEntriesRef.current = [];
      routesLayerRef.current = null;
      markerMapRef.current = {};
    };
  }, [flushPendingCamera]);

  // Close basemap menu on outside click or Escape
  useEffect(() => {
    if (!basemapMenuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (basemapMenuRef.current && !basemapMenuRef.current.contains(e.target as Node)) {
        setBasemapMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBasemapMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [basemapMenuOpen]);

  // Expose copy helper for popup buttons
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const handlePopupClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const copyBtn = target?.closest('[data-copy-jp]') as HTMLElement | null;
      if (!copyBtn) return;
      const text = copyBtn.getAttribute('data-copy-jp');
      if (!text) return;
      navigator.clipboard?.writeText(text).then(
        () => onNotify(`Copied Japanese name: ${text}`),
        () => onNotify(`Japanese name: ${text}`)
      );
    };

    container.addEventListener('click', handlePopupClick);
    return () => container.removeEventListener('click', handlePopupClick);
  }, [onNotify]);

  // Swap basemap layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const bm = BASEMAPS[basemap];
    const nextLayer = L.tileLayer(bm.url, {
      attribution: bm.attribution,
      maxZoom: bm.maxZoom,
    }).addTo(map);
    nextLayer.bringToBack();
    tileLayerRef.current = nextLayer;
  }, [basemap]);

  // Recalculate size and flush any queued bounds/focus when toggled on mobile
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isVisibleOnMobile) return;
    let rafId = 0;
    const t = window.setTimeout(() => {
      rafId = requestAnimationFrame(() => {
        flushPendingCamera(map);
      });
    }, 40);
    return () => {
      window.clearTimeout(t);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isVisibleOnMobile, flushPendingCamera]);

  // Reconcile marker visibility (day-only scoping vs category filters) and selection emphasis
  useEffect(() => {
    const markersLayer = markersLayerRef.current;
    if (!markersLayer) return;

    let highlightedIds: Set<string> | null = null;
    if (activeRoute?.isSequential && routeSelection) {
      highlightedIds = new Set<string>();
      if (routeSelection.kind === 'origin') {
        if (activeRoute.originId) highlightedIds.add(activeRoute.originId);
      } else if (routeSelection.kind === 'leg') {
        const fromId =
          routeSelection.legIndex === 0
            ? activeRoute.originId
            : activeRoute.stops[routeSelection.legIndex - 1]?.id;
        const toId = activeRoute.stops[routeSelection.legIndex]?.id;
        if (fromId) highlightedIds.add(fromId);
        if (toId) highlightedIds.add(toId);
      } else if (routeSelection.kind === 'stop') {
        const stopId = activeRoute.stops[routeSelection.stopIndex]?.id;
        if (stopId) highlightedIds.add(stopId);
      }
    }

    for (const entry of markerEntriesRef.current) {
      const shouldShow =
        useDayScope && scopedMarkerSet
          ? scopedMarkerSet.has(entry.id)
          : activeCategories.includes(entry.category);
      const isShown = markersLayer.hasLayer(entry.marker);

      if (shouldShow && !isShown) {
        markersLayer.addLayer(entry.marker);
      } else if (!shouldShow && isShown) {
        markersLayer.removeLayer(entry.marker);
      }

      if (shouldShow) {
        if (highlightedIds) {
          const isHighlighted = highlightedIds.has(entry.id);
          entry.marker.setOpacity(isHighlighted ? 1 : 0.42);
          entry.marker.setZIndexOffset(isHighlighted ? entry.baseZIndex + 350 : entry.baseZIndex);
        } else {
          entry.marker.setOpacity(1);
          entry.marker.setZIndexOffset(entry.baseZIndex);
        }
      }
    }
  }, [activeCategories, scopedMarkerSet, useDayScope, activeRoute, routeSelection]);

  // Update hotel marker icons and popup contents in place on currency or base hotel change
  useEffect(() => {
    HOTELS.forEach((hotel) => {
      const marker = markerMapRef.current[hotel.id];
      if (!marker) return;
      const isActiveBase = hotel.id === selectedPhase1Id || hotel.id === selectedPhase2Id;
      marker.setIcon(buildHotelMarkerIcon(hotel, isActiveBase));
      marker.setPopupContent(buildHotelPopupHtml(hotel, currency));
    });
  }, [currency, selectedPhase1Id, selectedPhase2Id]);

  // Handle selecting an individual portion (origin, leg, or stop) of a sequential day route
  const handleSelectRoutePart = useCallback(
    (next: RouteSelection) => {
      const map = mapRef.current;
      const route = activeRouteRef.current;
      if (popupTimerRef.current) {
        window.clearTimeout(popupTimerRef.current);
        popupTimerRef.current = null;
      }

      setRouteSelection(next);
      routeSelectionRef.current = next;

      if (!map || !route || !isMapReadyVisible(map)) return;

      const schedulePopup = (markerId: string | undefined) => {
        if (!markerId) return;
        const marker = markerMapRef.current[markerId];
        if (!marker) return;
        popupTimerRef.current = window.setTimeout(() => {
          popupTimerRef.current = null;
          if (mapRef.current && isMapReadyVisible(mapRef.current)) {
            marker.openPopup();
          }
        }, 320);
      };

      if (next === null) {
        map.closePopup();
        const allCoords: [number, number][] = [];
        for (const leg of renderedLegsRef.current) {
          for (const pt of leg.coords) allCoords.push(pt);
        }
        if (allCoords.length < 2) {
          allCoords.push(route.originCoords, ...route.stops.map((s) => s.coords));
        }
        if (allCoords.length >= 2) {
          safeFitBounds(map, L.latLngBounds(allCoords), true, 14);
        }
        return;
      }

      if (next.kind === 'origin') {
        flyToAvoidingCard(map, route.originCoords, 15, true);
        schedulePopup(route.originId);
        return;
      }

      if (next.kind === 'leg') {
        map.closePopup();
        const leg = renderedLegsRef.current[next.legIndex];
        const fromCoords =
          next.legIndex === 0
            ? route.originCoords
            : route.stops[next.legIndex - 1]?.coords ?? route.originCoords;
        const toCoords = route.stops[next.legIndex]?.coords;
        const legCoords =
          leg && leg.coords.length >= 2
            ? leg.coords
            : toCoords
              ? [fromCoords, toCoords]
              : [fromCoords];
        if (legCoords.length >= 2) {
          safeFitBounds(map, L.latLngBounds(legCoords), true, 15);
        }
        return;
      }

      if (next.kind === 'stop') {
        const stop = route.stops[next.stopIndex];
        if (!stop) return;
        flyToAvoidingCard(map, stop.coords, 15, true);
        schedulePopup(stop.id);
      }
    },
    [flyToAvoidingCard, safeFitBounds]
  );

  // Effect 1: Resolve route geometry (instant curved fallback, then upgrade via OSRM)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!activeRoute) {
      setRenderedLegs([]);
      setRouteMeta({ loading: false, summaryOverride: null });
      return;
    }

    if (activeRoute.stops.length === 0) {
      setRenderedLegs([]);
      setRouteMeta({ loading: false, summaryOverride: null });
      if (isMapReadyVisible(map)) {
        map.flyTo(activeRoute.originCoords, 14, { duration: 0.45 });
      }
      return;
    }

    const controller = new AbortController();

    // 1. Immediate curved fallback while OSRM loads
    const initialBounds: [number, number][] = [activeRoute.originCoords];
    const fallbackLegs: RenderedRouteLeg[] = [];

    if (activeRoute.isSequential) {
      let prevCoords = activeRoute.originCoords;
      activeRoute.stops.forEach((stop, idx) => {
        initialBounds.push(stop.coords);
        const arc = buildCurvedArc(prevCoords, stop.coords, idx % 2 === 0 ? 0.14 : -0.14);
        fallbackLegs.push({
          coords: arc,
          durationMinutes: stop.minutes,
          distanceKm: stop.distanceKm,
          isRoadVerified: false,
          mode: stop.mode,
        });
        prevCoords = stop.coords;
      });
    } else {
      activeRoute.stops.forEach((stop, idx) => {
        initialBounds.push(stop.coords);
        const arc = buildCurvedArc(
          activeRoute.originCoords,
          stop.coords,
          idx % 2 === 0 ? 0.16 : -0.16
        );
        fallbackLegs.push({
          coords: arc,
          durationMinutes: stop.minutes,
          distanceKm: stop.distanceKm,
          isRoadVerified: false,
          mode: stop.mode,
        });
      });
    }

    setRenderedLegs(fallbackLegs);

    if (initialBounds.length >= 2) {
      safeFitBounds(map, L.latLngBounds(initialBounds), true);
    }

    // If single stop is walk or rail, keep its transit/walk time directly without OSRM driving lookup
    const singleStop = activeRoute.stops.length === 1 ? activeRoute.stops[0] : null;
    if (
      !activeRoute.isSequential &&
      singleStop &&
      (singleStop.mode === 'walk' || singleStop.mode === 'rail')
    ) {
      setRouteMeta({
        loading: false,
        summaryOverride: `Estimated ${singleStop.mode} time: ${formatDuration(
          singleStop.minutes
        )} from ${activeRoute.originLabel}`,
      });
      return;
    }

    // 2. Fetch real road-following routes via OSRM
    setRouteMeta({ loading: true, summaryOverride: null });

    const loadRoadRoutes = async () => {
      if (activeRoute.isSequential || activeRoute.stops.length === 1) {
        const waypoints: [number, number][] = [
          activeRoute.originCoords,
          ...activeRoute.stops.map((s) => s.coords),
        ];
        const road = await fetchRoadRoute(waypoints, controller.signal);
        if (controller.signal.aborted || !road) {
          if (!controller.signal.aborted) {
            setRouteMeta({ loading: false, summaryOverride: null });
          }
          return;
        }

        if (!activeRoute.isSequential && activeRoute.originId && singleStop && road.legs[0]) {
          onRoadTimesResolved({
            [makeRoutePairKey(activeRoute.originId, singleStop.id)]: {
              minutes: road.legs[0].durationMinutes,
              distanceKm: road.legs[0].distanceKm,
            },
          });
        } else if (activeRoute.isSequential && activeRoute.originId) {
          const updates: Record<string, ResolvedRoadTime> = {};
          road.legs.forEach((leg, idx) => {
            const fromId = idx === 0 ? activeRoute.originId : activeRoute.stops[idx - 1]?.id;
            const toId = activeRoute.stops[idx]?.id;
            if (fromId && toId) {
              updates[makeRoutePairKey(fromId, toId)] = {
                minutes: leg.durationMinutes,
                distanceKm: leg.distanceKm,
              };
            }
          });
          if (Object.keys(updates).length > 0) {
            onRoadTimesResolved(updates);
          }
        }

        const roadLegs: RenderedRouteLeg[] = road.legs.map((leg: RoadLeg, idx: number) => ({
          coords: leg.coords,
          durationMinutes: leg.durationMinutes,
          distanceKm: leg.distanceKm,
          isRoadVerified: true,
          mode: activeRoute.stops[idx]?.mode,
        }));

        setRenderedLegs(roadLegs);

        const currentSelection = routeSelectionRef.current;
        if (currentSelection === null) {
          const roadBounds: [number, number][] = [];
          roadLegs.forEach((leg) => leg.coords.forEach((pt) => roadBounds.push(pt)));
          if (roadBounds.length >= 2) {
            safeFitBounds(map, L.latLngBounds(roadBounds), true);
          }
        } else if (currentSelection.kind === 'leg') {
          const selectedLeg = roadLegs[currentSelection.legIndex];
          if (selectedLeg && selectedLeg.coords.length >= 2) {
            safeFitBounds(map, L.latLngBounds(selectedLeg.coords), true, 15);
          }
        }

        const summaryText = activeRoute.isSequential
          ? `From ${activeRoute.originLabel} · ${activeRoute.stops.length} stops · ${road.totalDistanceKm.toFixed(
              1
            )} km · ${formatDuration(road.totalDurationMinutes)} via roads`
          : `${road.totalDistanceKm.toFixed(1)} km · ${formatDuration(
              road.totalDurationMinutes
            )} via roads from ${activeRoute.originLabel}`;

        setRouteMeta({ loading: false, summaryOverride: summaryText });
        return;
      }

      // Radial multi-stop hotel view: fetch drive/taxi stops in batches of 2; keep walk/rail as arcs
      const legResults: Array<RoadLeg | null> = new Array(activeRoute.stops.length).fill(null);
      const driveIndices = activeRoute.stops
        .map((stop, idx) => ({ stop, idx }))
        .filter(({ stop }) => stop.mode !== 'walk' && stop.mode !== 'rail');

      for (let i = 0; i < driveIndices.length; i += 2) {
        if (controller.signal.aborted) return;
        const batch = driveIndices.slice(i, i + 2);
        const res = await Promise.all(
          batch.map(({ stop }) =>
            fetchRoadRoute([activeRoute.originCoords, stop.coords], controller.signal)
          )
        );
        res.forEach((r, offset) => {
          legResults[batch[offset].idx] = r?.legs[0] ?? null;
        });
      }

      if (controller.signal.aborted) return;

      if (activeRoute.originId) {
        const updates: Record<string, ResolvedRoadTime> = {};
        activeRoute.stops.forEach((stop, idx) => {
          const leg = legResults[idx];
          if (leg) {
            updates[makeRoutePairKey(activeRoute.originId!, stop.id)] = {
              minutes: leg.durationMinutes,
              distanceKm: leg.distanceKm,
            };
          }
        });
        if (Object.keys(updates).length > 0) {
          onRoadTimesResolved(updates);
        }
      }

      const anySuccess = legResults.some((l) => l !== null);
      if (!anySuccess && driveIndices.length > 0) {
        setRouteMeta({ loading: false, summaryOverride: null });
        return;
      }

      const roadBounds: [number, number][] = [activeRoute.originCoords];
      const resolvedRadialLegs: RenderedRouteLeg[] = activeRoute.stops.map((stop, idx) => {
        const leg = legResults[idx];
        if (leg && leg.coords.length >= 2) {
          leg.coords.forEach((pt) => roadBounds.push(pt));
          return {
            coords: leg.coords,
            durationMinutes: leg.durationMinutes,
            distanceKm: leg.distanceKm,
            isRoadVerified: true,
            mode: stop.mode,
          };
        }
        roadBounds.push(stop.coords);
        return {
          coords: buildCurvedArc(
            activeRoute.originCoords,
            stop.coords,
            idx % 2 === 0 ? 0.16 : -0.16
          ),
          durationMinutes: stop.minutes,
          distanceKm: stop.distanceKm,
          isRoadVerified: false,
          mode: stop.mode,
        };
      });

      setRenderedLegs(resolvedRadialLegs);

      if (roadBounds.length >= 2) {
        safeFitBounds(map, L.latLngBounds(roadBounds), true);
      }

      setRouteMeta({
        loading: false,
        summaryOverride: `Showing ${activeRoute.stops.length} routes from ${activeRoute.originLabel}`,
      });
    };

    void loadRoadRoutes();

    return () => {
      controller.abort();
    };
  }, [activeRoute, onRoadTimesResolved, safeFitBounds]);

  // Effect 2: Draw polylines, interactive time pills, and stop badges with segment highlighting
  useEffect(() => {
    const routesLayer = routesLayerRef.current;
    if (!routesLayer) return;
    routesLayer.clearLayers();

    if (!activeRoute || renderedLegs.length === 0) return;

    const isSequential = activeRoute.isSequential;

    const getLegVisualState = (idx: number): 'boosted' | 'normal' | 'soft' | 'dimmed' => {
      if (!isSequential || routeSelection === null) return 'normal';
      if (routeSelection.kind === 'leg') {
        return idx === routeSelection.legIndex ? 'boosted' : 'dimmed';
      }
      if (routeSelection.kind === 'stop') {
        return idx === routeSelection.stopIndex ? 'boosted' : 'dimmed';
      }
      // origin selected
      return idx === 0 ? 'soft' : 'dimmed';
    };

    const drawLeg = (leg: RenderedRouteLeg, idx: number, state: 'boosted' | 'normal' | 'soft' | 'dimmed') => {
      const isDimmed = state === 'dimmed';
      const isBoosted = state === 'boosted';
      const isSoft = state === 'soft';

      const onLegClick = isSequential
        ? (e: L.LeafletMouseEvent) => {
            L.DomEvent.stopPropagation(e);
            const cur = routeSelectionRef.current;
            const isAlreadySelected = cur?.kind === 'leg' && cur.legIndex === idx;
            handleSelectRoutePart(isAlreadySelected ? null : { kind: 'leg', legIndex: idx });
          }
        : undefined;

      if (leg.isRoadVerified) {
        const casing = L.polyline(leg.coords, {
          color: '#FFFFFF',
          weight: isBoosted ? 8.5 : isDimmed ? 4.5 : isSequential ? 6.5 : 5.5,
          opacity: isDimmed ? 0.35 : isSoft ? 0.65 : isSequential ? 0.94 : 0.85,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: isSequential,
        }).addTo(routesLayer);

        const stroke = L.polyline(leg.coords, {
          color: activeRoute.color,
          weight: isBoosted ? 5.2 : isDimmed ? 2.6 : isSequential ? 4 : 3.5,
          opacity: isDimmed ? 0.25 : isSoft ? 0.58 : isSequential ? 0.96 : 0.88,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: isSequential,
        }).addTo(routesLayer);

        if (onLegClick) {
          casing.on('click', onLegClick);
          stroke.on('click', onLegClick);
        }
      } else {
        const arcLine = L.polyline(leg.coords, {
          color: activeRoute.color,
          weight: isBoosted ? 4.5 : isDimmed ? 2.2 : 3,
          opacity: isDimmed
            ? 0.22
            : isSoft
              ? 0.5
              : leg.mode === 'walk' || leg.mode === 'rail'
                ? 0.85
                : isBoosted
                  ? 0.92
                  : 0.58,
          dashArray: leg.mode === 'rail' ? '4 6' : '6 5',
          interactive: isSequential,
        }).addTo(routesLayer);

        if (onLegClick) {
          arcLine.on('click', onLegClick);
        }
      }

      const mid = leg.coords[Math.floor(leg.coords.length / 2)];
      if (!mid) return;

      const label =
        leg.mode === 'walk' || leg.mode === 'rail'
          ? `${formatDuration(leg.durationMinutes)} ${leg.mode}`
          : formatDuration(leg.durationMinutes);

      const pillBg = isSequential ? (isBoosted ? activeRoute.color : '#0F1E28') : '#fff';
      const pillText = isSequential ? '#fff' : '#0F1E28';
      const pillBorder = isSequential ? '#fff' : activeRoute.color;
      const pillOpacity = isDimmed ? 0.38 : isSoft ? 0.72 : 1;
      const pillShadow = isBoosted
        ? `0 0 0 2px ${activeRoute.color}55, 0 4px 10px rgba(15,30,40,0.34)`
        : isSequential
          ? '0 2px 6px rgba(15,30,40,0.3)'
          : '0 2px 6px rgba(15,30,40,0.22)';

      const pillIcon = L.divIcon({
        className: isSequential ? 'ok-time-pill-interactive' : 'ok-time-pill',
        iconSize: [78, 22],
        iconAnchor: [39, 11],
        html: `<div style="display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border-radius:9999px;background:${pillBg};color:${pillText};font-size:11px;font-weight:${
          isBoosted ? 700 : 600
        };white-space:nowrap;border:1.5px solid ${pillBorder};box-shadow:${pillShadow};opacity:${pillOpacity};font-variant-numeric:tabular-nums;">${label}</div>`,
      });

      const pillMarker = L.marker(mid, {
        icon: pillIcon,
        interactive: isSequential,
        zIndexOffset: isBoosted ? 520 : isDimmed ? 360 : 400,
      }).addTo(routesLayer);

      if (onLegClick) {
        pillMarker.on('click', onLegClick);
      }
    };

    // Draw dimmed legs first, then emphasized/boosted legs on top
    const legEntries = renderedLegs.map((leg, idx) => ({
      leg,
      idx,
      state: getLegVisualState(idx),
    }));
    legEntries
      .filter((item) => item.state === 'dimmed' || item.state === 'soft')
      .forEach((item) => drawLeg(item.leg, item.idx, item.state));
    legEntries
      .filter((item) => item.state === 'normal' || item.state === 'boosted')
      .forEach((item) => drawLeg(item.leg, item.idx, item.state));

    // Sequential numbered stop badges (clickable to focus that stop)
    if (isSequential) {
      activeRoute.stops.forEach((stop, idx) => {
        let badgeState: 'boosted' | 'normal' | 'dimmed' = 'normal';
        if (routeSelection !== null) {
          if (routeSelection.kind === 'stop') {
            badgeState = idx === routeSelection.stopIndex ? 'boosted' : 'dimmed';
          } else if (routeSelection.kind === 'leg') {
            if (idx === routeSelection.legIndex) {
              badgeState = 'boosted';
            } else if (idx === routeSelection.legIndex - 1) {
              badgeState = 'normal';
            } else {
              badgeState = 'dimmed';
            }
          } else {
            badgeState = 'dimmed';
          }
        }

        const size = badgeState === 'boosted' ? 24 : 20;
        const opacity = badgeState === 'dimmed' ? 0.42 : 1;
        const ring =
          badgeState === 'boosted'
            ? `box-shadow:0 0 0 2.5px ${activeRoute.color}55, 0 3px 8px rgba(15,23,42,0.4);`
            : 'box-shadow:0 2px 5px rgba(15,23,42,0.35);';

        const badgeIcon = L.divIcon({
          className: 'ok-time-pill-interactive',
          iconSize: [size, size],
          iconAnchor: [-4, size - 2],
          html: `<div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${
            activeRoute.color
          };color:#fff;font-size:${
            badgeState === 'boosted' ? 12 : 11
          }px;font-weight:700;border:2px solid #fff;opacity:${opacity};${ring}">${
            stop.stepNumber ?? idx + 1
          }</div>`,
        });

        const badgeMarker = L.marker(stop.coords, {
          icon: badgeIcon,
          interactive: true,
          zIndexOffset: badgeState === 'boosted' ? 620 : badgeState === 'dimmed' ? 460 : 500,
        }).addTo(routesLayer);

        badgeMarker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          const cur = routeSelectionRef.current;
          const isAlreadySelected = cur?.kind === 'stop' && cur.stopIndex === idx;
          handleSelectRoutePart(isAlreadySelected ? null : { kind: 'stop', stopIndex: idx });
        });
      });
    }
  }, [activeRoute, renderedLegs, routeSelection, handleSelectRoutePart]);

  // Fly to focused POI / Hotel and open popup (only when map container is visible & sized)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!focusTarget) {
      pendingFocusRef.current = null;
      map.closePopup();
      return;
    }
    const zoom = focusTarget.zoom ?? 14;
    if (!isMapReadyVisible(map)) {
      pendingFocusRef.current = { coords: focusTarget.coords, id: focusTarget.id, zoom };
      return;
    }
    pendingFocusRef.current = null;
    if (!activeRoute || activeRoute.kind === 'hotel-all' || activeRoute.stops.length === 0) {
      map.flyTo(focusTarget.coords, zoom, { duration: 0.5 });
    }
    const marker = markerMapRef.current[focusTarget.id];
    if (marker) {
      const t = window.setTimeout(() => {
        if (isMapReadyVisible(map)) {
          marker.openPopup();
        }
      }, 260);
      return () => window.clearTimeout(t);
    }
  }, [focusTarget, activeRoute]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map || !isMapReadyVisible(map)) return;
    setRouteSelection(null);
    routeSelectionRef.current = null;
    map.closePopup();
    map.invalidateSize({ animate: false });
    map.flyTo(OKINAWA_CENTER, OKINAWA_ZOOM, { duration: 0.5 });
  };

  const handleToggleDayScope = () => {
    if (useDayScope) {
      setShowAllPins(true);
      onResetCategories();
    } else {
      setShowAllPins(false);
    }
  };

  const handleCategoryPillClick = (cat: MapCategory) => {
    if (useDayScope) {
      setShowAllPins(true);
      onFocusCategory(cat);
      return;
    }
    onToggleCategory(cat);
  };

  // Re-frame full route or active leg when the bottom-left drawer expands so it doesn't cover route pins
  useEffect(() => {
    if (!isDrawerExpanded) return;
    const map = mapRef.current;
    const route = activeRouteRef.current;
    if (!map || !route || !route.isSequential || !isMapReadyVisible(map)) return;

    const rafId = requestAnimationFrame(() => {
      const sel = routeSelectionRef.current;
      if (sel === null) {
        const allCoords: [number, number][] = [];
        for (const leg of renderedLegsRef.current) {
          for (const pt of leg.coords) allCoords.push(pt);
        }
        if (allCoords.length < 2) {
          allCoords.push(route.originCoords, ...route.stops.map((s) => s.coords));
        }
        if (allCoords.length >= 2) {
          safeFitBounds(map, L.latLngBounds(allCoords), true, 14);
        }
      } else if (sel.kind === 'leg') {
        const leg = renderedLegsRef.current[sel.legIndex];
        if (leg && leg.coords.length >= 2) {
          safeFitBounds(map, L.latLngBounds(leg.coords), true, 15);
        }
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [isDrawerExpanded, safeFitBounds]);

  const legsDisplay: RouteLegDisplay[] = useMemo(
    () =>
      renderedLegs.map((leg) => ({
        durationMinutes: leg.durationMinutes,
        distanceKm: leg.distanceKm,
        isRoadVerified: leg.isRoadVerified,
      })),
    [renderedLegs]
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#DDE3E0]">
      <div
        ref={mapContainerRef}
        className="relative z-0 h-full w-full"
        aria-label="Okinawa interactive map"
      />

      {/* Top Floating Map Controls (Matched h-9 across Layer Pills & Right Controls) */}
      <div
        ref={topBarRef}
        className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 z-[450] flex flex-wrap items-center justify-between gap-2"
      >
        <div
          role="group"
          aria-label="Map layer filters"
          className="pointer-events-auto flex flex-wrap items-center gap-1.5"
        >
          {hasScopedIds && activeRoute && (
            <button
              type="button"
              onClick={handleToggleDayScope}
              aria-pressed={useDayScope}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[13px] font-medium transition-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A7A] ${
                useDayScope
                  ? 'border-[#0F1E28] bg-[#0F1E28] text-white shadow-[0_4px_14px_rgba(15,30,40,0.16)] hover:bg-[#19303F]'
                  : 'border-[#DCDFD9] bg-white/95 text-[#0F1E28] shadow-[0_4px_14px_rgba(15,30,40,0.09)] backdrop-blur-md hover:bg-[#F5F6F3]'
              }`}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${useDayScope ? 'ring-1 ring-white/80' : ''}`}
                style={{ backgroundColor: activeRoute.color }}
                aria-hidden="true"
              />
              <span>{activeRoute.scopedLabel ?? 'Day stops'}</span>
            </button>
          )}

          {(() => {
            const isAllActive = !useDayScope && activeCategories.length === FILTER_OPTIONS.length;
            return FILTER_OPTIONS.map((opt) => {
              const active = !useDayScope && activeCategories.includes(opt.id);
              const pillCls = isAllActive
                ? 'border-[#DCDFD9] bg-white/95 text-[#0F1E28] shadow-[0_4px_14px_rgba(15,30,40,0.09)] backdrop-blur-md hover:bg-[#F5F6F3]'
                : active
                  ? 'border-[#0F1E28] bg-[#0F1E28] text-white shadow-[0_4px_14px_rgba(15,30,40,0.16)] hover:bg-[#19303F]'
                  : 'border-[#DCDFD9]/85 bg-white/68 text-[#5B6B76] shadow-none backdrop-blur-sm hover:bg-white/92 hover:text-[#0F1E28]';
              const dotCls = isAllActive
                ? 'h-2 w-2 shrink-0 rounded-full'
                : active
                  ? 'h-2 w-2 shrink-0 rounded-full ring-1 ring-white/80'
                  : 'h-2 w-2 shrink-0 rounded-full border-[1.5px] bg-transparent';

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleCategoryPillClick(opt.id)}
                  aria-pressed={active}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[13px] font-medium transition-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A7A] ${pillCls}`}
                >
                  <span
                    className={dotCls}
                    style={
                      isAllActive || active
                        ? { backgroundColor: opt.color }
                        : { borderColor: opt.color }
                    }
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </button>
              );
            });
          })()}
        </div>

        {/* Top-Right Basemap Switcher & Map Actions */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <div ref={basemapMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setBasemapMenuOpen((v) => !v)}
              aria-expanded={basemapMenuOpen}
              aria-haspopup="menu"
              className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg border border-[#DCDFD9] bg-white/95 px-3 text-[13px] font-medium text-[#0F1E28] shadow-[0_4px_14px_rgba(15,30,40,0.09)] backdrop-blur-md hover:bg-[#F5F6F3] transition-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A7A]"
            >
              {BASEMAPS[basemap].label}
            </button>
            {basemapMenuOpen && (
              <div
                role="menu"
                aria-label="Basemap options"
                className="absolute right-0 mt-1.5 w-36 rounded-lg border border-[#DCDFD9] bg-white p-1 shadow-[0_12px_28px_rgba(15,30,40,0.14)]"
              >
                {(Object.keys(BASEMAPS) as BasemapId[]).map((bmId) => (
                  <button
                    key={bmId}
                    type="button"
                    role="menuitemradio"
                    aria-checked={basemap === bmId}
                    onClick={() => {
                      onBasemapChange(bmId);
                      setBasemapMenuOpen(false);
                    }}
                    className={`block w-full rounded-md px-2.5 py-1.5 text-left text-[13px] transition-surface cursor-pointer ${
                      basemap === bmId
                        ? 'bg-[#0F1E28] font-medium text-white'
                        : 'text-[#2E3E49] hover:bg-[#F5F6F3] hover:text-[#0F1E28]'
                    }`}
                  >
                    {BASEMAPS[bmId].label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeRoute && (
            <button
              type="button"
              onClick={onClearRoute}
              className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#DCDFD9] bg-white/95 px-3 text-[13px] font-medium text-[#0F1E28] shadow-[0_4px_14px_rgba(15,30,40,0.09)] backdrop-blur-md hover:bg-[#F5F6F3] transition-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A7A]"
            >
              <X size={14} aria-hidden="true" />
              <span>Clear Routes</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DCDFD9] bg-white/95 px-3 text-[13px] font-medium text-[#0F1E28] shadow-[0_4px_14px_rgba(15,30,40,0.09)] backdrop-blur-md hover:bg-[#F5F6F3] transition-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A7A]"
          >
            <ArrowsOutSimple size={14} aria-hidden="true" />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      {/* Bottom-Left Active Route Summary & Expandable Itinerary Drawer */}
      {activeRoute && (
        <RouteDrawerCard
          cardRef={routeCardRef}
          activeRoute={activeRoute}
          routeMeta={routeMeta}
          legsDisplay={legsDisplay}
          isExpanded={isDrawerExpanded}
          onToggleExpanded={() => setIsDrawerExpanded((v) => !v)}
          selection={routeSelection}
          onSelect={handleSelectRoutePart}
          onClearRoute={onClearRoute}
          isDayScoped={useDayScope}
          canToggleDayScope={hasScopedIds}
          onToggleDayScope={handleToggleDayScope}
        />
      )}
    </div>
  );
}

export default MapPanel;
