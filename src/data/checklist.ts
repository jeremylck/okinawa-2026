import type { ChecklistItemDef } from './types';

export const CHECKLIST_ITEMS: ChecklistItemDef[] = [
  {
    id: 'car-rental',
    urgency: 'Urgent',
    title: 'Locked-In Car Rental: ORIX SA Compact (Ref W8365865)',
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
    title: 'Sat Dec 19 (13:30–17:00): Whale Watching Opener (Operator Weather Call)',
    detail:
      'Miegusuku Port afternoon tour (9-min walk from THE NEST Naha; verify free weather-cancel policy). Dec 16 20:00 upgrade: Sat Dec 19 rain slashed to 2.6 mm AM then completely dry 12:00–24:00 (0 mm, 26/23°C, SSW 7→6 m/s) ahead of Sun’s cold front — looking much more promising; let the operator make the wave call Fri/Sat AM & pack seasickness pills (if cancelled or bumpy, swap cleanly to San-A Naha Main Place + RYUBO 1F JILL STUART; Tue Dec 22 is dry/partly sunny NE 6–7 m/s as cleanest backup).',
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
    title: 'Travel Insurance (MSIG TravelEasy Standard) & IDP Ready · Visit Japan Web & Tax-Free',
    detail:
      'Settled: MSIG TravelEasy Standard (2 adults; save policy PDF & 24-hr MSIG Assist hotline +65 6323 8288 — separate from ORIX CDW+RAP) & 1949 Geneva IDP obtained. Pack physical IDP + Singapore physical driving licence + physical passports (needed for tax-free shopping at PARCO CITY, AEON Rycom, RYUBO, MEGA Don Quijote & Ashibinaa — photocopies not accepted) + Visit Japan Web QR codes + credit card in primary driver\'s name (for ORIX Pay at Rental Site). Pre-download offline Google Maps for Okinawa. Note Nov 1, 2026 Tax-Free Reform: sealed consumable bags are abolished; pay full tax-inclusive price in-store (¥5,000 combined threshold), register refund method (prefer credit card; watch for voucher/point-only stores), and complete Customs verification at OKA Int\'l 3F Check-in Lobby Customs Kiosk (or Visit Japan Web on lobby Wi-Fi) BEFORE checking bags with Scoot (keep items accessible near top of suitcases in case of Red inspection; cash refund kiosk is 2F post-security).',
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
      'Updated Dec 16 20:00 forecast: dry Thu–Fri daytime Dec 17–18 (22–24°C, 0 mm through Fri 19:00; brisk NNE 8 m/s Thu PM & only 0.8 mm light Fri late-evening drizzle), Sat Dec 19 improved dramatically (only 2.6 mm AM rain then completely dry 12:00–24:00, 26/23°C, SSW 7→6 m/s), wetter cold-front rain Sun Dec 20 (23 mm total: 15 mm heavy AM, 3 mm PM, dry by 18:00, gusty SW→N 9 m/s), then dry Mon–Wed Dec 21–23 (coolest Mon 20/18°C N 8 m/s, turning partly sunny Tue 22/17°C & Wed 24/18°C). Pack breathable shirts + windbreaker (Thu Chatan boardwalk, Sat boat & cooler Mon–Tue Dec 21–22), thin rain shell & compact umbrella (Fri late night, Sat AM & Sun AM), small bag for shoes (Fri Shuri Castle Seiden), physical passports (AEON Rycom, PARCO), sunglasses, sunscreen, easy slip-on shoes + clean socks, collapsible eco-tote, seasickness pills (Sat Whale Watching), and empty water bottle.',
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
