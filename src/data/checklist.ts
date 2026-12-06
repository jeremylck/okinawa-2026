import type { ChecklistItemDef } from './types';

export const CHECKLIST_ITEMS: ChecklistItemDef[] = [
  {
    id: 'car-rental',
    urgency: 'Urgent',
    title: 'Car Rental: Book Full-Trip AquaKyara (or fallback agency)',
    detail:
      'Live Dec 6 verified full-trip totals (Dec 10 09:30–Dec 22 18:00, +8 Naha parking nts): AquaKyara Compact Option A ¥97,500 (SGD 789) / Option B ¥100,800 (SGD 816, +9 parking nts, incl. ¥3,300 06:30 AM out-of-hours fee — confirm OKA/Naha Flexi handover vs Chatan placeholder via WhatsApp); ORIX SA Foreign Language Counter sale ¥88,880 Airport return / ¥92,180 Asahibashi drop-off (3-min walk to THE NEST Naha, CDW+RAP+ETC incl.); Times C-1 ¥79,200 / C-2 Hybrid ¥92,290 (Super Safety incl., closes 18:00 sharp, no ETC); OTS Basic ¥66,800 / Premium ¥72,300 (ETC incl., manual form confirmation); Toyota C1 ¥136,620 EN rack (JP member est. ¥125,158). Note THE NEST Naha parking is ¥1,800/nt first-come (cheaper coin lots across street).',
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
    title: 'Sat Dec 12 (19:00): Reserve Kafuku Onna Agu Pork Shabu-Shabu',
    detail:
      'Reserve for Day 3 dinner after Busena Marine Park (3-min drive from Okinawa Marriott Rizzan).',
  },
  {
    id: 'dining-chodoya',
    urgency: 'Urgent',
    title: 'Thu Dec 17 (19:00): Reserve Nakijin Agu Shabu Chodoya (Naha)',
    detail:
      'Reserve for Day 8 dinner near Sakaemachi Arcade.',
  },
  {
    id: 'shuri-entry',
    urgency: 'Urgent',
    title: 'Fri Dec 18 (13:30/14:00): Shuri Castle Seiden Timed Entry',
    detail:
      'Pre-book online entry slot (13:30 or 14:00) for Fri Dec 18 (reconstructed Seiden Main Hall reopened Nov 23, 2026; ¥1,000 admission).',
  },
  {
    id: 'whale-tour',
    urgency: 'High',
    title: 'Sat Dec 19 (13:30–17:00): Book Whale Watching Opener',
    detail:
      'Choose Miegusuku Port afternoon tour (9-min walk from THE NEST Naha; verify clear weather refund/reboard policy — Sun Dec 20, Mon Dec 21 & Tue Dec 22 are 3 backup windows).',
  },
  {
    id: 'tickets-discount',
    urgency: 'High',
    title: 'Pre-Buy Discounted Attraction Tickets',
    detail:
      'Buy discounted Churaumi Aquarium tickets (OTS counter / konbini / Klook), Ryukyu Mura online ticket (cheaper than ¥2,000 gate), Southeast Botanical Gardens Illumination ticket (Sun Dec 13 before Dec 19 surge pricing), and Murasaki Mura Ryukyu Lantern Festival (¥1,800, Mon Dec 14).',
  },
  {
    id: 'docs-insurance',
    urgency: 'High',
    title: 'Driving Docs, Visit Japan Web & Rental Excess Insurance',
    detail:
      'Pack AA Singapore 1949 Geneva IDP + Singapore physical driving licence + passports + Visit Japan Web QR codes. Ensure Singapore travel insurance covers >= SGD 500 (¥50,000) rental car excess for AquaKyara.',
  },
  {
    id: 'esim-cash-ic',
    urgency: 'High',
    title: 'Japan eSIM, JPY Cash & Transit Card Setup',
    detail:
      'Install Japan eSIM before Dec 9 night departure; bring zero-FX card (YouTrip / Trust / Wise) + ¥30,000 to ¥50,000 JPY cash (soba shops, Makishi Market, coin parking, expressway tolls without ETC) + Apple Wallet Suica/ICOCA for Yui Rail.',
  },
  {
    id: 'packing-gear',
    urgency: 'Packing',
    title: 'Scoot Baggage & December Okinawa Car Gear',
    detail:
      'Check Scoot TR835 return checked baggage weight (matcha tins + Yachimun pottery + Ryukyu glass); pack neck pillow/eye mask for 1:50 AM red-eye, windbreaker (Kouri/Busena/boat), seasickness pills (Sat Dec 19 Whale Watching / Tue Dec 15 or Sun Dec 20 optional Zamami), phone car mount + USB-C car charger, Type A 2-pin plug, and bubble wrap.',
  },
  {
    id: 'airport-taxi',
    urgency: 'Before Departure',
    title: 'Day 13 Front-Desk 6:00 AM Taxi Pre-Booking',
    detail:
      'Pre-book 6:00 AM taxi to OKA Airport at Naha hotel front desk on Tue Dec 22 evening for Wed Dec 23 departure (skip this step if booking AquaKyara Option B 06:30 AM OKA Airport drop-off).',
  },
];
