import type { ChecklistItemDef } from './types';

export const CHECKLIST_ITEMS: ChecklistItemDef[] = [
  {
    id: 'car-rental',
    urgency: 'Urgent',
    title: 'Locked-In Car Rental: ORIX SA Compact',
    detail:
      'Pickup Thu Dec 10 09:30 at Naha Airport Dedicated foreign language counter (1558 · Toyosaki, 09:00–19:00; shuttle Flight TR834, Quick Check-In: Yes) -> Return Tue Dec 22 18:30 at Asahibashi Station West Dedicated foreign language counter (1582 · 2-3-1 Nishi, 08:00–19:00, 3-min walk to THE NEST Naha). Total ¥92,180 tax incl. (¥65,450 base + ¥3,300 one-way + ¥14,300 CDW + ¥8,580 RAP + ¥550 ETC; Pay at Rental Site). Pre-fill Rental Terms & Conditions online before pickup (car.orix.co.jp/eng/userguide/terms.html). Note THE NEST Naha parking is ¥1,800/nt first-come (cheaper coin lots across street).',
  },
  {
    id: 'hotels-book',
    urgency: 'Urgent',
    title: 'Locked-In Hotels: Okinawa Marriott Rizzan & THE NEST Naha',
    detail:
      'Phase 1 Dec 10–14 (4N): Okinawa Marriott Rizzan 1 King Ocean View B&B (30 sqm, SGD 982 / ¥121,273 Bonvoy member; free cancel before Dec 7 23:59; confirm ¥1,500 parking cap at check-in). Phase 2 Dec 14–23 (9N): THE NEST Naha Superior Twin RO (26 sqm, SGD 1,366 / ¥168,722; free cancel until Dec 12 23:59 JST).',
  },
  {
    id: 'dining-res',
    urgency: 'Urgent',
    title: 'Thu Dec 10 (19:00): Reserve Yakiniku Ryukyu no Ushi (Onna)',
    detail:
      'Reserve online early for Day 1 dinner (4-min drive from Okinawa Marriott Rizzan).',
  },
  {
    id: 'dining-kafuku',
    urgency: 'Urgent',
    title: 'Sat Dec 12: Casual Dinner Near Okinawa Zoo (Skip/Cancel Kafuku Onna)',
    detail:
      'Day 3 shifted to Kouri Island + Okinawa Zoo with dinner near the Zoo / Koza instead of driving back to Onna for 19:00 Kafuku — cancel any Kafuku booking if already made.',
  },
  {
    id: 'dining-chodoya',
    urgency: 'Urgent',
    title: 'Sat Dec 19 (19:00): Optional Nakijin Agu Shabu Chodoya (or Naha Izakaya)',
    detail:
      'Moved from Thu Dec 17 to Sat Dec 19 (replacing Jack’s Steak House, already visited Mon Dec 14) so Thu has a full American Village evening — keep flexible with Naha late-night izakayas if preferred.',
  },
  {
    id: 'shuri-entry',
    urgency: 'Urgent',
    title: 'Fri Dec 18 (13:30/14:00): Shuri Castle Seiden Timed Entry',
    detail:
      'Pre-book online entry slot (13:30 or 14:00 via Webket) for Fri Dec 18 (reconstructed Seiden Main Hall reopened Nov 23, 2026; ¥1,000 admission). Shoes must be removed inside Seiden — bring a small bag or use the provided bag.',
  },
  {
    id: 'whale-tour',
    urgency: 'High',
    title: 'Whale Watching: Reschedule Sat Dec 19 -> Tue Dec 22 (13:30–17:00)',
    detail:
      'Dec 18 19:00 alert: Sat Dec 19 has active Naha High Wave (2.5→3 m, 波浪注意報) & Thunderstorm Advisories with 80–100% rain all day — check your operator first thing Sat AM and reschedule to Tue Dec 22 (13:30–17:00, upgraded to sunny turning cloudy 晴のち曇, 22/16°C) if free weather-reschedule is offered; pack seasickness pills.',
  },
  {
    id: 'tickets-discount',
    urgency: 'High',
    title: 'Pre-Buy Discounted Attraction Tickets',
    detail:
      'Buy discounted Churaumi Aquarium tickets (OTS counter / konbini / Klook), DMM Kariyushi Aquarium e-tickets (last entry 18:00), Ryukyu Mura online ticket (cheaper than ¥2,000 gate), Southeast Botanical Gardens Illumination ticket (Sun Dec 13 before Dec 19 surge pricing), and Murasaki Mura Ryukyu Lantern Festival (¥1,800, Mon Dec 14).',
  },
  {
    id: 'docs-insurance',
    urgency: 'High',
    title: 'Travel Insurance & IDP Ready · Visit Japan Web & Tax-Free',
    detail:
      'Save travel insurance policy PDF & 24-hr emergency hotline (separate from ORIX CDW+RAP), and have your 1949 Geneva IDP ready. Pack physical IDP + Singapore physical driving licence + physical passports (needed for tax-free shopping at PARCO CITY, AEON Rycom, RYUBO, MEGA Don Quijote & Ashibinaa — photocopies not accepted) + Visit Japan Web QR codes + credit card in primary driver\'s name (for ORIX Pay at Rental Site). Pre-download offline Google Maps for Okinawa. Note Nov 1, 2026 Tax-Free Reform: sealed consumable bags are abolished; pay full tax-inclusive price in-store (¥5,000 combined threshold), register refund method (prefer credit card; watch for voucher/point-only stores), and complete Customs verification at OKA Int\'l 3F Check-in Lobby Customs Kiosk (or Visit Japan Web on lobby Wi-Fi) BEFORE checking bags with Scoot (keep items accessible near top of suitcases in case of Red inspection; cash refund kiosk is 2F post-security).',
  },
  {
    id: 'esim-cash-ic',
    urgency: 'High',
    title: 'Japan eSIM, JPY Cash & Yui Rail Tap-to-Pay Setup',
    detail:
      'Install Japan eSIM before Dec 9 night departure; bring zero-FX card (YouTrip / Trust / Wise) — Yui Rail accepts direct contactless Visa/Mastercard/JCB tap-to-pay at the pink gate reader (1 card/device per person; works on Android & iPhone; optional Suica/ICOCA on blue reader or paper QR tickets). ORIX ETC card included (verify green light at pickup; ≤20 km/h in purple lanes; tolls settled at return). Change ~SGD 250–300 per person (~¥30,000–¥37,000 each; ¥60,000–¥74,000 combined) in Singapore for cash-only soba shops, Uminchu Shokudo, Ojima tempura, Makishi Market, Yachimun pottery, coin laundry & Naha coin parking — request plenty of ¥1,000 notes. Also bring SGD 100 cash each as emergency backup (7-Bank/Lawson ATM withdrawal via Trust/YouTrip/Wise usually beats Okinawa street money-changer rates).',
  },
  {
    id: 'packing-gear',
    urgency: 'Packing',
    title: 'Scoot Baggage, Car, Meds & Tech Gear',
    detail:
      'Double-check Scoot TR835 return checked baggage weight before buying Yachimun pottery, Ryukyu glass & matcha tins; pack bubble wrap, phone car mount + 12V USB-C car charger (many domestic SA compacts lack Apple CarPlay/Android Auto, so phone mount does heavy lifting; keep USB-A data cable & save rural MapCodes/phone numbers as backup), portable power bank, Type A 2-pin plug, and a small coin pouch (¥100/¥500 coins). Medication check: verify OTC cold/sinus/allergy meds contain NO pseudoephedrine or codeine (strictly prohibited in Japan).',
  },
  {
    id: 'packing-daypack',
    urgency: 'Packing',
    title: 'Red-Eye Flight, December Weather & Daily Daypack',
    detail:
      'Updated Dec 19 12:00 forecast: windy cold front Sun Dec 20 (gale-like N 12–13 m/s gusts, cool 20°C→18–19°C, intermittent light drizzle 0.1–1 mm/h, 3→5 m waves — 100% indoor Okimyu/OKA 2F/RYUBO day), completely dry & cool Mon Dec 21 (曇, 0 mm all 24h, 19–20°C / 17°C night, N 8–9 m/s — ideal for Makishi, Yachimun & Shikina-en), sunny turning cloudy Tue Dec 22 (晴のち曇, 22/16°C, 30% — play Whale Watching by ear or sunny Umikaji), then intermittent rain Wed Dec 23 (曇時々雨 70%, 23/19°C — 06:00 taxi). Pack warm windbreaker/jacket (Sun–Tue), sturdy umbrella (Sun & Wed), physical passports (RYUBO/OKA), seasickness pills (if Tue Whale Watching), collapsible eco-tote, and empty water bottle.',
  },
  {
    id: 'home-prep',
    urgency: 'Packing',
    title: 'Pre-Departure Home Prep',
    detail:
      'Confirm pet care/feeder handover (if applicable), water/treat houseplants for 2 weeks away, clear out fridge perishables & trash, and pause any scheduled deliveries.',
  },
  {
    id: 'airport-taxi',
    urgency: 'Before Departure',
    title: 'Day 13 Front-Desk 6:00 AM Taxi Pre-Booking',
    detail:
      'Pre-book 6:00 AM taxi to OKA Airport at THE NEST Naha front desk on Tue Dec 22 evening for Wed Dec 23 departure (aim to return ORIX car by 18:00 at Asahibashi for Naha rush-hour buffer; closes 19:00 sharp).',
  },
];
