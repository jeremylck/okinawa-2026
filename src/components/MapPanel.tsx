import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { ArrowsOutSimple, Path, X } from '@phosphor-icons/react';
import { HOTELS } from '../data/hotels';
import { POIS } from '../data/pois';
import type { ActiveRoute, BasemapId, Currency, MapCategory, ResolvedRoadTime } from '../data/types';
import {
  buildCurvedArc,
  buildGoogleMapsUrl,
  formatDualMoney,
  formatDuration,
  getCategoryColor,
  getCategoryLabel,
} from '../utils/format';
import { fetchRoadRoute, makeRoutePairKey, type RoadLeg } from '../utils/routing';

interface MapPanelProps {
  currency: Currency;
  activeCategories: MapCategory[];
  onToggleCategory: (cat: MapCategory) => void;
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

const BASEMAPS: Record<
  BasemapId,
  { label: string; url: string; attribution: string; maxZoom: number }
> = {
  'esri-street': {
    label: 'Esri Street',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
  },
  'esri-topo': {
    label: 'Esri Topo',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
  },
  'esri-sat': {
    label: 'Esri Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
  },
  'gsi-std': {
    label: 'Japan GSI',
    url: 'https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png',
    attribution: '&copy; Geospatial Information Authority of Japan (GSI)',
    maxZoom: 18,
  },
};

const FILTER_OPTIONS: Array<{ id: MapCategory; label: string; color: string }> = [
  { id: 'hotels', label: 'Hotels', color: '#0E5A7A' },
  { id: 'sight', label: 'Sights', color: '#0D646E' },
  { id: 'shop', label: 'Shop', color: '#564587' },
  { id: 'matcha', label: 'Matcha', color: '#265C42' },
  { id: 'food', label: 'Food', color: '#A83232' },
  { id: 'transit', label: 'Port / Air', color: '#3B4D59' },
];

const OKINAWA_CENTER: [number, number] = [26.43, 127.80];
const OKINAWA_ZOOM = 10;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getPoiIconSvg(cat: string): string {
  switch (cat) {
    case 'sight':
      return '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor"><path d="M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.72,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56ZM128,168a36,36,0,1,1,36-36A36,36,0,0,1,128,168Z"/></svg>';
    case 'shop':
      return '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor"><path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-88,96A48.05,48.05,0,0,1,80,88a8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0A48.05,48.05,0,0,1,128,136Z"/></svg>';
    case 'matcha':
      return '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor"><path d="M208,80H32a8,8,0,0,0-8,8v48a96.11,96.11,0,0,0,96,96,96.11,96.11,0,0,0,84.42-50A40,40,0,0,0,248,144V120A40,40,0,0,0,208,80Zm24,64a24,24,0,0,1-24,24h-2a95.88,95.88,0,0,0,10-42V96h0a24,24,0,0,1,24,24Z"/></svg>';
    case 'food':
      return '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor"><path d="M216,32a8,8,0,0,0-8-8c-44.71,0-72,38.49-72,96v48a8,8,0,0,0,8,8h24v48a8,8,0,0,0,16,0V32ZM96,32a8,8,0,0,0-16,0V88H64V32a8,8,0,0,0-16,0V88a32,32,0,0,0,24,31v105a8,8,0,0,0,16,0V119a32,32,0,0,0,24-31V32a8,8,0,0,0-16,0V88H96Z"/></svg>';
    default:
      return '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor"><path d="M227.32,122.34,152,80V40a24,24,0,0,0-48,0V80L28.68,122.34A8,8,0,0,0,24,129.6V152a8,8,0,0,0,10.29,7.67L104,138.86V184l-21.66,16.24A8,8,0,0,0,79,206.65V224a8,8,0,0,0,10.29,7.67L128,220l38.71,11.67A8,8,0,0,0,177,224V206.65a8,8,0,0,0-3.34-6.41L152,184V138.86l69.71,20.81A8,8,0,0,0,232,152V129.6A8,8,0,0,0,227.32,122.34Z"/></svg>';
  }
}

export function MapPanel({
  currency,
  activeCategories,
  onToggleCategory,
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
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Record<string, L.Marker>>({});
  const pendingBoundsRef = useRef<L.LatLngBounds | null>(null);
  const pendingFocusRef = useRef<{ coords: [number, number]; id: string; zoom: number } | null>(null);
  const [basemapMenuOpen, setBasemapMenuOpen] = useState(false);
  const [routeMeta, setRouteMeta] = useState<{
    loading: boolean;
    summaryOverride: string | null;
  }>({ loading: false, summaryOverride: null });

  const isMapReadyVisible = (map: L.Map): boolean => {
    const el = map.getContainer();
    return Boolean(el && el.clientWidth >= 50 && el.clientHeight >= 50);
  };

  const safeFitBounds = (map: L.Map, bounds: L.LatLngBounds, animate = true): boolean => {
    if (!bounds.isValid()) return false;
    if (!isMapReadyVisible(map)) {
      pendingBoundsRef.current = bounds;
      return false;
    }
    map.invalidateSize({ animate: false });
    const size = map.getSize();
    if (size.x < 50 || size.y < 50) {
      pendingBoundsRef.current = bounds;
      return false;
    }
    const pad = Math.max(16, Math.min(56, Math.floor(Math.min(size.x, size.y) * 0.14)));
    pendingBoundsRef.current = null;
    map.fitBounds(bounds, {
      padding: [pad, pad],
      maxZoom: 14,
      animate,
    });
    return true;
  };

  const flushPendingCamera = (map: L.Map) => {
    if (!isMapReadyVisible(map)) return;
    map.invalidateSize({ animate: false });
    if (pendingBoundsRef.current) {
      const b = pendingBoundsRef.current;
      pendingBoundsRef.current = null;
      safeFitBounds(map, b, false);
    }
    if (pendingFocusRef.current) {
      const f = pendingFocusRef.current;
      pendingFocusRef.current = null;
      if (!pendingBoundsRef.current && !activeRoute) {
        map.flyTo(f.coords, f.zoom, { duration: 0.45 });
      }
      const marker = markerMapRef.current[f.id];
      if (marker) {
        setTimeout(() => {
          if (isMapReadyVisible(map)) {
            marker.openPopup();
          }
        }, 220);
      }
    }
  };

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: OKINAWA_CENTER,
      zoom: OKINAWA_ZOOM,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const bm = BASEMAPS[basemap];
    const tileLayer = L.tileLayer(bm.url, {
      attribution: bm.attribution,
      maxZoom: bm.maxZoom,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    const routesLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersLayer;
    routesLayerRef.current = routesLayer;

    const ro = new ResizeObserver(() => {
      if (isMapReadyVisible(map)) {
        requestAnimationFrame(() => flushPendingCamera(map));
      }
    });
    ro.observe(mapContainerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      routesLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisibleOnMobile]);

  // Render markers whenever active layers, currency, or selected bases change
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    markerMapRef.current = {};

    const showHotels = activeCategories.includes('hotels');

    if (showHotels) {
      HOTELS.forEach((hotel) => {
        const isPhase1 = hotel.phase === 1;
        const bg = isPhase1 ? '#0E5A7A' : '#B84426';
        const isActiveBase =
          hotel.id === selectedPhase1Id || hotel.id === selectedPhase2Id;
        const ringStyle = hotel.isTopPick
          ? 'box-shadow: 0 0 0 2.5px #C59638, 0 4px 12px rgba(15,30,40,0.3);'
          : isActiveBase
          ? 'box-shadow: 0 0 0 2.5px #0F1E28, 0 4px 12px rgba(15,30,40,0.28);'
          : 'box-shadow: 0 2px 8px rgba(15,30,40,0.28);';

        const icon = L.divIcon({
          className: 'ok-div-icon',
          iconSize: [34, 26],
          iconAnchor: [17, 13],
          popupAnchor: [0, -14],
          html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:26px;border-radius:6px;background:${bg};color:#fff;font-family:Inter,sans-serif;font-weight:600;font-size:12px;border:2px solid #fff;${ringStyle}">${escapeHtml(
            hotel.id
          )}</div>`,
        });

        const gmaps = buildGoogleMapsUrl(hotel.coords, hotel.japaneseName);
        const popupHtml = `
          <div style="padding:14px 16px;">
            <div style="font-family:'Shippori Mincho',Georgia,serif;font-weight:600;font-size:15px;color:#0F1E28;margin-bottom:2px;">
              ${escapeHtml(hotel.id)} · ${escapeHtml(hotel.name)}
            </div>
            <div style="font-size:12px;color:#4A5A66;margin-bottom:8px;">
              Phase ${hotel.phase} (${hotel.nights} nights) · ${escapeHtml(hotel.locationLabel)}
            </div>
            <div style="font-size:13px;font-weight:600;color:${bg};margin-bottom:6px;font-variant-numeric:tabular-nums;">
              ${escapeHtml(formatDualMoney(hotel.nightlyJpy, currency))}/nt · Total ${escapeHtml(
          formatDualMoney(hotel.totalJpy, currency)
        )}
            </div>
            <div style="font-size:12px;color:#2E3E49;margin-bottom:10px;line-height:1.45;">
              ${escapeHtml(hotel.roomSummary)}<br/>
              Breakfast: ${
                hotel.breakfastJpyPerAdult === 0
                  ? 'Free light pastries'
                  : `${escapeHtml(formatDualMoney(hotel.breakfastJpyPerAdult, currency))}/adult`
              }
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" data-copy-jp="${escapeHtml(
                hotel.japaneseName
              )}" style="cursor:pointer;border:1px solid #DCDFD9;background:#F5F6F3;border-radius:6px;padding:4px 9px;font-size:12px;font-weight:500;color:#0F1E28;">
                Copy JP Name
              </button>
              <a href="${gmaps}" target="_blank" rel="noopener noreferrer" style="border:1px solid #DCDFD9;background:#FFFFFF;border-radius:6px;padding:4px 9px;font-size:12px;font-weight:500;color:#0E5A7A;text-decoration:none;">
                Google Maps
              </a>
            </div>
          </div>
        `;

        const marker = L.marker(hotel.coords, { icon, zIndexOffset: hotel.isTopPick ? 300 : 200 })
          .bindPopup(popupHtml, { autoPanPaddingTopLeft: L.point(12, 138) })
          .addTo(layer);
        markerMapRef.current[hotel.id] = marker;
      });
    }

    POIS.forEach((poi) => {
      if (!activeCategories.includes(poi.category)) return;
      const color = getCategoryColor(poi.category);
      const svg = getPoiIconSvg(poi.category);
      const icon = L.divIcon({
        className: 'ok-div-icon',
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        popupAnchor: [0, -14],
        html: `<div style="display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:9999px;background:${color};color:#fff;border:2px solid #fff;box-shadow:0 2px 8px rgba(15,30,40,0.28);">${svg}</div>`,
      });

      const gmaps = buildGoogleMapsUrl(poi.coords, poi.japaneseName);
      const popupHtml = `
        <div style="padding:14px 16px;">
          <div style="font-size:12px;font-weight:600;color:${color};margin-bottom:2px;">
            ${escapeHtml(getCategoryLabel(poi.category))} · ${escapeHtml(poi.area)}${
        poi.badge ? ` · ${escapeHtml(poi.badge)}` : ''
      }
          </div>
          <div style="font-family:'Shippori Mincho',Georgia,serif;font-weight:600;font-size:15px;color:#0F1E28;margin-bottom:5px;">
            ${escapeHtml(poi.name)}
          </div>
          <div style="font-size:12px;color:#2E3E49;margin-bottom:6px;line-height:1.45;">
            ${escapeHtml(poi.description)}
          </div>
          ${
            poi.hours
              ? `<div style="font-size:12px;color:#4A5A66;margin-bottom:10px;">Hours: ${escapeHtml(
                  poi.hours
                )}</div>`
              : ''
          }
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" data-copy-jp="${escapeHtml(
              poi.japaneseName
            )}" style="cursor:pointer;border:1px solid #DCDFD9;background:#F5F6F3;border-radius:6px;padding:4px 9px;font-size:12px;font-weight:500;color:#0F1E28;">
              Copy JP Name
            </button>
            <a href="${gmaps}" target="_blank" rel="noopener noreferrer" style="border:1px solid #DCDFD9;background:#FFFFFF;border-radius:6px;padding:4px 9px;font-size:12px;font-weight:500;color:#0E5A7A;text-decoration:none;">
              Google Maps
            </a>
          </div>
        </div>
      `;

      const marker = L.marker(poi.coords, { icon, zIndexOffset: 50 })
        .bindPopup(popupHtml, { autoPanPaddingTopLeft: L.point(12, 138) })
        .addTo(layer);
      markerMapRef.current[poi.id] = marker;
    });
  }, [activeCategories, currency, selectedPhase1Id, selectedPhase2Id]);

  // Draw routes (instant curved fallback, then upgrade to real OSRM road-following routes)
  useEffect(() => {
    const routesLayer = routesLayerRef.current;
    const map = mapRef.current;
    if (!routesLayer || !map) return;
    routesLayer.clearLayers();

    if (!activeRoute || activeRoute.stops.length === 0) {
      setRouteMeta({ loading: false, summaryOverride: null });
      return;
    }

    const controller = new AbortController();

    const drawStopBadges = () => {
      if (!activeRoute.isSequential) return;
      activeRoute.stops.forEach((stop, idx) => {
        const badgeIcon = L.divIcon({
          className: 'ok-time-pill',
          iconSize: [20, 20],
          iconAnchor: [-4, 18],
          html: `<div style="display:flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:9999px;background:${activeRoute.color};color:#fff;font-size:11px;font-weight:700;border:2px solid #fff;box-shadow:0 2px 5px rgba(15,23,42,0.35);">${
            idx + 1
          }</div>`,
        });
        L.marker(stop.coords, { icon: badgeIcon, interactive: false, zIndexOffset: 500 }).addTo(
          routesLayer
        );
      });
    };

    const drawTimePill = (
      coords: [number, number],
      minutes: number,
      isSequential: boolean,
      modeSuffix?: 'walk' | 'rail' | 'drive' | 'taxi'
    ) => {
      const label =
        modeSuffix === 'walk' || modeSuffix === 'rail'
          ? `${formatDuration(minutes)} ${modeSuffix}`
          : formatDuration(minutes);
      const pill = L.divIcon({
        className: 'ok-time-pill',
        iconSize: [78, 22],
        iconAnchor: [39, 11],
        html: isSequential
          ? `<div style="display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border-radius:9999px;background:#0F1E28;color:#fff;font-size:11px;font-weight:600;white-space:nowrap;border:1.5px solid #fff;box-shadow:0 2px 6px rgba(15,30,40,0.3);font-variant-numeric:tabular-nums;">${label}</div>`
          : `<div style="display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border-radius:9999px;background:#fff;color:#0F1E28;font-size:11px;font-weight:600;white-space:nowrap;border:1.5px solid ${activeRoute.color};box-shadow:0 2px 6px rgba(15,30,40,0.22);font-variant-numeric:tabular-nums;">${label}</div>`,
      });
      L.marker(coords, { icon: pill, interactive: false, zIndexOffset: 400 }).addTo(routesLayer);
    };

    // 1. Immediate curved fallback while OSRM loads
    const initialBounds: [number, number][] = [activeRoute.originCoords];
    if (activeRoute.isSequential) {
      let prevCoords = activeRoute.originCoords;
      activeRoute.stops.forEach((stop, idx) => {
        initialBounds.push(stop.coords);
        const arc = buildCurvedArc(prevCoords, stop.coords, idx % 2 === 0 ? 0.14 : -0.14);
        L.polyline(arc, {
          color: activeRoute.color,
          weight: 3,
          opacity: 0.55,
          dashArray: '6 5',
        }).addTo(routesLayer);
        drawTimePill(arc[Math.floor(arc.length / 2)], stop.minutes, true, stop.mode);
        prevCoords = stop.coords;
      });
      drawStopBadges();
    } else {
      activeRoute.stops.forEach((stop, idx) => {
        initialBounds.push(stop.coords);
        const arc = buildCurvedArc(
          activeRoute.originCoords,
          stop.coords,
          idx % 2 === 0 ? 0.16 : -0.16
        );
        L.polyline(arc, {
          color: activeRoute.color,
          weight: 3,
          opacity: stop.mode === 'walk' || stop.mode === 'rail' ? 0.85 : 0.55,
          dashArray: stop.mode === 'rail' ? '4 6' : '6 5',
        }).addTo(routesLayer);
        drawTimePill(arc[Math.floor(arc.length / 2)], stop.minutes, false, stop.mode);
      });
    }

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

        routesLayer.clearLayers();
        const roadBounds: [number, number][] = [];

        road.legs.forEach((leg: RoadLeg, idx: number) => {
          leg.coords.forEach((pt) => roadBounds.push(pt));
          // Google Maps-style crisp white casing + colored road polyline
          L.polyline(leg.coords, {
            color: '#FFFFFF',
            weight: 6.5,
            opacity: 0.92,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(routesLayer);
          L.polyline(leg.coords, {
            color: activeRoute.color,
            weight: 4,
            opacity: 0.95,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(routesLayer);

          const mid = leg.coords[Math.floor(leg.coords.length / 2)];
          if (mid) {
            drawTimePill(
              mid,
              leg.durationMinutes,
              activeRoute.isSequential,
              activeRoute.stops[idx]?.mode
            );
          }
        });

        drawStopBadges();

        if (roadBounds.length >= 2) {
          safeFitBounds(map, L.latLngBounds(roadBounds), true);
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

      routesLayer.clearLayers();
      const roadBounds: [number, number][] = [activeRoute.originCoords];

      activeRoute.stops.forEach((stop, idx) => {
        const leg = legResults[idx];
        if (leg && leg.coords.length >= 2) {
          leg.coords.forEach((pt) => roadBounds.push(pt));
          L.polyline(leg.coords, {
            color: '#FFFFFF',
            weight: 5.5,
            opacity: 0.85,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(routesLayer);
          L.polyline(leg.coords, {
            color: activeRoute.color,
            weight: 3.5,
            opacity: 0.88,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(routesLayer);
          const mid = leg.coords[Math.floor(leg.coords.length / 2)];
          if (mid) drawTimePill(mid, leg.durationMinutes, false, stop.mode);
        } else {
          roadBounds.push(stop.coords);
          const arc = buildCurvedArc(
            activeRoute.originCoords,
            stop.coords,
            idx % 2 === 0 ? 0.16 : -0.16
          );
          L.polyline(arc, {
            color: activeRoute.color,
            weight: 3,
            opacity: stop.mode === 'walk' || stop.mode === 'rail' ? 0.85 : 0.7,
            dashArray: stop.mode === 'rail' ? '4 6' : '6 5',
          }).addTo(routesLayer);
          drawTimePill(arc[Math.floor(arc.length / 2)], stop.minutes, false, stop.mode);
        }
      });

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
  }, [activeRoute, onRoadTimesResolved]);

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
    map.invalidateSize({ animate: false });
    map.flyTo(OKINAWA_CENTER, OKINAWA_ZOOM, { duration: 0.5 });
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#DDE3E0]">
      <div ref={mapContainerRef} className="h-full w-full" aria-label="Okinawa interactive map" />

      {/* Top Floating Map Controls (Matched h-9 across Layer Pills & Right Controls) */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 z-[450] flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Map layer filters"
          className="pointer-events-auto flex flex-wrap items-center gap-1.5"
        >
          {(() => {
            const isAllActive = activeCategories.length === FILTER_OPTIONS.length;
            return FILTER_OPTIONS.map((opt) => {
              const active = activeCategories.includes(opt.id);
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
                  onClick={() => onToggleCategory(opt.id)}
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
          <div className="relative">
            <button
              type="button"
              onClick={() => setBasemapMenuOpen((v) => !v)}
              aria-expanded={basemapMenuOpen}
              className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg border border-[#DCDFD9] bg-white/95 px-3 text-[13px] font-medium text-[#0F1E28] shadow-[0_4px_14px_rgba(15,30,40,0.09)] backdrop-blur-md hover:bg-[#F5F6F3] transition-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E5A7A]"
            >
              {BASEMAPS[basemap].label}
            </button>
            {basemapMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-36 rounded-lg border border-[#DCDFD9] bg-white p-1 shadow-[0_12px_28px_rgba(15,30,40,0.14)]">
                {(Object.keys(BASEMAPS) as BasemapId[]).map((bmId) => (
                  <button
                    key={bmId}
                    type="button"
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

      {/* Bottom-Left Active Route Summary Banner */}
      {activeRoute && (
        <div
          className="pointer-events-auto absolute bottom-4 left-3.5 z-[450] max-w-[calc(100%-4.75rem)] sm:max-w-sm rounded-lg border border-[#DCDFD9] bg-white/95 px-3.5 py-2.5 shadow-[0_8px_24px_rgba(15,30,40,0.12)] backdrop-blur-md"
          style={{ borderLeftWidth: '3px', borderLeftColor: activeRoute.color }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#0F1E28]">
                <Path size={16} weight="bold" style={{ color: activeRoute.color }} aria-hidden="true" />
                <span className="truncate">{activeRoute.title}</span>
              </div>
              <p className="mt-0.5 text-[13px] text-[#4A5A66] tabular-nums">
                {routeMeta.loading
                  ? `${activeRoute.subtitle} · Fetching road route...`
                  : routeMeta.summaryOverride ?? activeRoute.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearRoute}
              aria-label="Clear active route"
              className="rounded-md p-1 text-[#4A5A66] hover:bg-[#F5F6F3] hover:text-[#0F1E28] transition-surface cursor-pointer"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
