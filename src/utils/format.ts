import type { Currency, MapCategory, POICategory } from '../data/types';

export const SGD_TO_JPY = 123.5;

export const PHASE_COLORS = {
  1: '#0E5A7A',
  2: '#B84426',
} as const;

export const MAP_CATEGORY_META: Record<
  MapCategory,
  { label: string; filterLabel: string; color: string }
> = {
  hotels: { label: 'Hotels', filterLabel: 'Hotels', color: '#0E5A7A' },
  sight: { label: 'Sight', filterLabel: 'Sights', color: '#0D646E' },
  shop: { label: 'Shop', filterLabel: 'Shop', color: '#564587' },
  matcha: { label: 'Matcha', filterLabel: 'Matcha', color: '#265C42' },
  food: { label: 'Food', filterLabel: 'Food', color: '#A83232' },
  transit: { label: 'Port / Air', filterLabel: 'Port / Air', color: '#3B4D59' },
};

export function formatMoney(jpy: number, currency: Currency): string {
  if (currency === 'JPY') {
    return `¥${Math.round(jpy).toLocaleString('en-US')}`;
  }
  const sgd = Math.round(jpy / SGD_TO_JPY);
  return `SGD ${sgd.toLocaleString('en-US')}`;
}

export function formatDualMoney(jpy: number, currency: Currency): string {
  const sgd = Math.round(jpy / SGD_TO_JPY);
  const jpyStr = `¥${Math.round(jpy).toLocaleString('en-US')}`;
  const sgdStr = `SGD ${sgd.toLocaleString('en-US')}`;
  return currency === 'SGD' ? `${sgdStr} (${jpyStr})` : `${jpyStr} (${sgdStr})`;
}

export function formatSqmRate(totalJpy: number, nights: number, sqm: number, currency: Currency): string {
  const perNightPerSqmJpy = totalJpy / nights / sqm;
  if (currency === 'JPY') {
    return `¥${Math.round(perNightPerSqmJpy).toLocaleString('en-US')}/sqm`;
  }
  return `SGD ${(perNightPerSqmJpy / SGD_TO_JPY).toFixed(2)}/sqm`;
}

/** Haversine distance in km */
export function distanceKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * sinLon * sinLon;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Estimate realistic Okinawa driving/transit time in minutes */
export function estimateDriveMinutes(a: [number, number], b: [number, number]): number {
  const km = distanceKm(a, b);
  if (km < 0.4) return 3;
  // Road winding factor ~1.28; slower in Naha city (<8 km) vs highway/Route 58
  const roadKm = km * 1.28;
  const avgKmh = km < 6 ? 24 : km < 20 ? 36 : 48;
  return Math.max(3, Math.round((roadKm / avgKmh) * 60));
}

export function formatDuration(mins: number): string {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

/** Quadratic Bezier curve points for crisp Leaflet route arcs */
export function buildCurvedArc(
  start: [number, number],
  end: [number, number],
  curvature = 0.16,
  segments = 28
): [number, number][] {
  const lat1 = start[0];
  const lng1 = start[1];
  const lat2 = end[0];
  const lng2 = end[1];

  const dLat = lat2 - lat1;
  const dLng = lng2 - lng1;
  const midLat = (lat1 + lat2) / 2;
  const midLng = (lng1 + lng2) / 2;

  // Offset perpendicular to segment
  const ctrlLat = midLat - dLng * curvature;
  const ctrlLng = midLng + dLat * curvature;

  const pts: [number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const inv = 1 - t;
    const lat = inv * inv * lat1 + 2 * inv * t * ctrlLat + t * t * lat2;
    const lng = inv * inv * lng1 + 2 * inv * t * ctrlLng + t * t * lng2;
    pts.push([lat, lng]);
  }
  return pts;
}

export function buildGoogleMapsUrl(coords: [number, number], query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${query} @${coords[0]},${coords[1]}`
  )}`;
}

export function getCategoryColor(cat: POICategory): string {
  return MAP_CATEGORY_META[cat].color;
}

export function getCategoryLabel(cat: POICategory): string {
  return MAP_CATEGORY_META[cat].label;
}
