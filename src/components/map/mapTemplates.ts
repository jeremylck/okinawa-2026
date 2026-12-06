import L from 'leaflet';
import type { BasemapId, Currency, Hotel, MapCategory, POI } from '../../data/types';
import {
  MAP_CATEGORY_META,
  PHASE_COLORS,
  buildGoogleMapsUrl,
  formatDualMoney,
  getCategoryColor,
  getCategoryLabel,
} from '../../utils/format';

export const BASEMAPS: Record<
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

export const FILTER_OPTIONS: Array<{ id: MapCategory; label: string; color: string }> = (
  ['hotels', 'sight', 'shop', 'matcha', 'food', 'transit'] as const
).map((id) => ({
  id,
  label: MAP_CATEGORY_META[id].filterLabel,
  color: MAP_CATEGORY_META[id].color,
}));

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getPoiIconSvg(cat: string): string {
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

export function buildHotelMarkerIcon(hotel: Hotel, isActiveBase: boolean): L.DivIcon {
  const bg = PHASE_COLORS[hotel.phase];
  const ringStyle = hotel.isTopPick
    ? 'box-shadow: 0 0 0 2.5px #C59638, 0 4px 12px rgba(15,30,40,0.3);'
    : isActiveBase
      ? 'box-shadow: 0 0 0 2.5px #0F1E28, 0 4px 12px rgba(15,30,40,0.28);'
      : 'box-shadow: 0 2px 8px rgba(15,30,40,0.28);';

  return L.divIcon({
    className: 'ok-div-icon',
    iconSize: [34, 26],
    iconAnchor: [17, 13],
    popupAnchor: [0, -14],
    html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:26px;border-radius:6px;background:${bg};color:#fff;font-family:Inter,sans-serif;font-weight:600;font-size:12px;border:2px solid #fff;${ringStyle}">${escapeHtml(
      hotel.id
    )}</div>`,
  });
}

export function buildHotelPopupHtml(hotel: Hotel, currency: Currency): string {
  const bg = PHASE_COLORS[hotel.phase];
  const gmaps = buildGoogleMapsUrl(hotel.coords, hotel.japaneseName);
  const breakfastText = hotel.breakfastIncluded
    ? 'Included in room rate'
    : hotel.breakfastJpyPerAdult === 0
      ? 'Complimentary'
      : `${escapeHtml(formatDualMoney(hotel.breakfastJpyPerAdult, currency))}/adult`;

  return `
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
        Breakfast: ${breakfastText}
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
}

export function buildPoiMarkerIcon(poi: POI): L.DivIcon {
  const color = getCategoryColor(poi.category);
  const svg = getPoiIconSvg(poi.category);
  return L.divIcon({
    className: 'ok-div-icon',
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
    html: `<div style="display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:9999px;background:${color};color:#fff;border:2px solid #fff;box-shadow:0 2px 8px rgba(15,30,40,0.28);">${svg}</div>`,
  });
}

export function buildPoiPopupHtml(poi: POI): string {
  const color = getCategoryColor(poi.category);
  const gmaps = buildGoogleMapsUrl(poi.coords, poi.japaneseName);
  return `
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
}
