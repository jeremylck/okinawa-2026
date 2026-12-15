import type { PoiId } from './pois';

export type Currency = 'SGD' | 'JPY';

export type SidebarTab = 'hotels' | 'itinerary' | 'food' | 'matrix' | 'checklist';

export type MapCategory = 'hotels' | 'sight' | 'shop' | 'matcha' | 'food' | 'transit';

export type BasemapId = 'esri-street' | 'esri-topo' | 'esri-sat' | 'gsi-std';

export type Area = 'North' | 'Central' | 'Naha';

export type POICategory = 'transit' | 'sight' | 'shop' | 'matcha' | 'food';

export interface HotelDestinationTime {
  poiId: PoiId;
  label: string;
  minutes: number;
  mode: 'drive' | 'walk' | 'rail' | 'taxi';
}

export interface Hotel {
  id: string; // 'P1'..'P6', 'N2', 'N1', 'N3', 'N4'
  phase: 1 | 2;
  nights: number;
  name: string;
  shortName?: string;
  japaneseName: string;
  locationLabel: string;
  coords: [number, number];
  totalJpy: number;
  nightlyJpy: number;
  memberTotalJpy?: number;
  rating: number;
  roomSummary: string;
  sqm: number;
  sqmMax?: number;
  isTopPick?: boolean;
  pickBadge?: string;
  parkingText: string;
  parkingJpyPerNight: number;
  parkingCapJpy?: number;
  laundryText: string;
  breakfastText: string;
  breakfastJpyPerAdult: number;
  breakfastIncluded?: boolean;
  pros: string;
  cons: string;
  inventoryNote?: string;
  keyDestinations: HotelDestinationTime[];
}

export interface POI {
  id: string;
  name: string;
  shortName?: string;
  japaneseName: string;
  category: POICategory;
  area: Area;
  coords: [number, number];
  description: string;
  hours?: string;
  /** 0 = Sun, 1 = Mon, ... 6 = Sat */
  closedDays?: number[];
  tightWindowNote?: string;
  badge?: 'Must-Visit' | 'Hidden Gem';
  indexNumber?: number;
}

export type ItineraryItemStatus = 'done' | 'skipped';

export interface ItineraryItem {
  id: string;
  time: string;
  label: string;
  note?: string;
  poiIds?: PoiId[];
  routePoiIds?: PoiId[];
  hotelStop?: 'phase1' | 'phase2';
}

export interface FlightInfo {
  sector: string;
  flightNumber: string;
  prep: string;
  depart: string;
  arrive: string;
  departTime: string;
  arriveTime: string;
}

export interface ItineraryDay {
  day: number;
  dateIso: string; // '2026-12-10'
  dateLabel: string; // 'Thu, Dec 10'
  weekday: number; // 0..6
  phase: 1 | 2;
  title: string;
  modeLabel: string;
  weatherSensitivity: 'Low' | 'Moderate' | 'High';
  summary: string;
  poiIds: PoiId[];
  items: ItineraryItem[];
  planBPoiIds?: PoiId[];
  planBItems?: ItineraryItem[];
  planBLabel?: string;
  planBNote?: string;
  alwaysShowPlanBNote?: boolean;
  endsAtBase?: boolean;
}

export interface CarRentalOption {
  id: string;
  agency: string;
  label: string;
  scheduleLabel: string;
  totalJpy: number;
  days: number;
  nahaParkingNights: number;
  skipsDepartureTaxi: boolean;
  insuranceSummary: string;
  etcSummary: string;
  dropoffSummary: string;
  isPreferred?: boolean;
  isLockedIn?: boolean;
  reservationNumber?: string;
  vehicleClass?: string;
  pickupLocation?: string;
  pickupHeading?: string;
  dropoffLocation?: string;
  dropoffHeading?: string;
  totalLabel?: string;
  paymentMethod?: string;
  quickCheckIn?: boolean;
  shuttleNote?: string;
  cancellationSummary?: string;
  breakdown?: {
    baseJpy: number;
    dropoffJpy: number;
    cdwJpy: number;
    rapJpy: number;
    etcJpy: number;
  };
}

export interface ChecklistItemDef {
  id: string;
  urgency: 'Urgent' | 'High' | 'Packing' | 'Before Departure';
  title: string;
  detail: string;
}

export interface ResolvedRoadTime {
  minutes: number;
  distanceKm: number;
}

export interface ActiveRouteStop {
  id: string;
  name: string;
  shortLabel?: string;
  coords: [number, number];
  minutes: number;
  distanceKm?: number;
  mode?: 'drive' | 'walk' | 'rail' | 'taxi';
  color: string;
  stepNumber?: number;
  time?: string;
  itemLabel?: string;
}

export interface ActiveRoute {
  kind: 'hotel-all' | 'hotel-single' | 'day-loop' | 'poi-focus';
  title: string;
  subtitle: string;
  originId?: string;
  originCoords: [number, number];
  originLabel: string;
  originShortLabel?: string;
  /** Optional marker ID allowlist to declutter the map when viewing a day route. */
  scopedMarkerIds?: string[];
  /** Compact label for the map scope pill (e.g. "Day 6 stops"). */
  scopedLabel?: string;
  stops: ActiveRouteStop[];
  color: string;
  isSequential: boolean;
}
