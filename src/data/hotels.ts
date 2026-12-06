import type { Hotel } from './types';

function defineHotels<const Id extends string>(
  list: Array<Hotel & { id: Id }>
): Array<Hotel & { id: Id }> {
  return list;
}

export const HOTELS = defineHotels([
  // Phase 1: Locked In — Okinawa Marriott Rizzan Resort & Spa (4 Nights: Dec 10–14)
  {
    id: 'P1',
    phase: 1,
    nights: 4,
    name: 'Okinawa Marriott Rizzan Resort & Spa',
    shortName: 'Marriott Rizzan',
    japaneseName: '沖縄マリオット リザン リゾート＆スパ',
    locationLabel: 'Onna Village (Tancha Bay)',
    coords: [26.4633, 127.8166],
    totalJpy: 121273,
    nightlyJpy: 30318,
    rating: 4.2,
    roomSummary: '30 sqm (Superior 1 King Ocean View w/ Tub & Balcony, Bonvoy Member B&B)',
    sqm: 30,
    isTopPick: true,
    pickBadge: 'Locked In · 1 King Ocean View + B&B',
    parkingText: '¥500/nt self-parking, capped at ¥1,500 total (confirm cap at check-in; marriott.com template displays ¥1,500/day)',
    parkingJpyPerNight: 500,
    parkingCapJpy: 1500,
    laundryText: 'Coin laundry on 3F–10F (¥200 wash / ¥100 dry · free detergent)',
    breakfastText: 'Full Tancha Bay & Shichifuku buffets (daily breakfast for 2 INCLUDED)',
    breakfastJpyPerAdult: 0,
    breakfastIncluded: true,
    pros: 'Prime Onna Tancha Bay location (2–4 min to Kafuku Agu & Ryukyu no Ushi, ~15 min to Busena Marine Park — solves Day 3 17:15–19:00 gap cleanly); 1 King Ocean View room with tub; daily buffet breakfast for 2 already included; free cancellation until Dec 7.',
    cons: 'Active Marriott construction notice on overview page (ongoing work, daytime noise possible); no Room Only plan offered for Dec 10–14 (meal packages only).',
    inventoryNote: 'Locked in · Dec 10–14 (4N, tax incl.): ¥121,273 Bonvoy Member B&B · Free cancel before Dec 7 23:59 local time',
    keyDestinations: [
      { poiId: 'kafuku-onna', label: 'Kafuku Agu Shabu', minutes: 3, mode: 'drive' },
      { poiId: 'ryukyu-no-ushi', label: 'Ryukyu no Ushi Wagyu', minutes: 4, mode: 'drive' },
      { poiId: 'ryukyu-mura', label: 'Ryukyu Mura', minutes: 10, mode: 'drive' },
      { poiId: 'busena-marine-park', label: 'Busena Marine Park', minutes: 15, mode: 'drive' },
      { poiId: 'murasaki-mura', label: 'Murasaki Mura', minutes: 18, mode: 'drive' },
      { poiId: 'churaumi', label: 'Churaumi Aquarium', minutes: 55, mode: 'drive' },
    ],
  },

  // Phase 2: Locked In — THE NEST Naha (9 Nights: Dec 14–23)
  {
    id: 'N2',
    phase: 2,
    nights: 9,
    name: 'THE NEST Naha',
    shortName: 'THE NEST Naha',
    japaneseName: 'THE NEST 那覇',
    locationLabel: 'Nishi / Asahibashi',
    coords: [26.2121, 127.6736],
    totalJpy: 168722,
    nightlyJpy: 18747,
    rating: 4.1,
    roomSummary: '26 sqm (Superior Twin, bath w/ washing area, Consecutive Stay RO)',
    sqm: 26,
    isTopPick: true,
    pickBadge: 'Locked In · Superior Twin 26 sqm RO',
    parkingText: '¥1,800/nt (cheaper coin lots across street)',
    parkingJpyPerNight: 1800,
    laundryText: 'Self-service laundry',
    breakfastText: 'Modern hotel buffet (rebuilt 2025 · front-desk OK)',
    breakfastJpyPerAdult: 1980,
    pros: 'Best Naha space-to-price ratio when booking 26 sqm Superior Twin; newer stylish design; complimentary afternoon happy hour; 8-min taxi to OKA Airport; 2-min walk to Jack\'s Steak House; 5 min to Asahibashi Monorail.',
    cons: '12 to 15 min walk (or 2 rail stops) to Kokusai-dori; Dec 17–20 (4N) surged to ¥26,128/nt vs ¥12,842/nt on Dec 14–16 & 21–22.',
    inventoryNote: 'Locked in · Dec 14–23 (9N, tax incl.): ¥168,722 Superior Twin RO (Dec 17–20 at ¥26,128/nt) · Free cancel until Dec 12 23:59 JST',
    keyDestinations: [
      { poiId: 'jacks-steak', label: "Jack's Steak House", minutes: 2, mode: 'walk' },
      { poiId: 'oka-airport', label: 'Naha Airport (OKA)', minutes: 8, mode: 'taxi' },
      { poiId: 'miegusuku-port', label: 'Miegusuku Whale Port', minutes: 9, mode: 'walk' },
      { poiId: 'ryubo', label: 'RYUBO Dept Store', minutes: 10, mode: 'walk' },
      { poiId: 'kokusai-dori', label: 'Kokusai-dori', minutes: 14, mode: 'walk' },
      { poiId: 'shuri-castle', label: 'Shuri Castle (Yui Rail)', minutes: 24, mode: 'rail' },
    ],
  },
]);

export type HotelId = (typeof HOTELS)[number]['id'];
