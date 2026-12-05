import type { ChecklistItemDef } from './types';

export const CHECKLIST_ITEMS: ChecklistItemDef[] = [
  {
    id: 'car-rental',
    urgency: 'Urgent',
    title: 'Car Rental: Book AquaKyara (or fallback agency)',
    detail:
      'AquaKyara Compact (Dec 10, 09:30): Option A Naha hotel drop-off Tue Dec 22 18:00 (est. SGD 802 / ¥99,000) OR Option B OKA Airport drop-off Wed Dec 23 06:30 AM (est. SGD 828 / ¥102,300) — re-quote +2d extension. Fallback: OTS (est. ¥66,800 to ¥72,300) or Times C-1/C-2 (est. ¥79,300 to ¥92,430).',
  },
  {
    id: 'hotels-book',
    urgency: 'Urgent',
    title: 'Confirm Phase 1 & Phase 2 Hotels (Dec 6–8 Free-Cancel Cutoffs)',
    detail:
      'Phase 1 Dec 10 to 15 (5N, verified Dec 5 official sites): Okinawa Marriott Rizzan 1 King Ocean View B&B (30 sqm, SGD 1,130 / ¥139,493 Bonvoy member, free cancel until Dec 7), The Moon Beach Renovated Twin RO (32.4 sqm, SGD 787 / ¥97,200, free cancel until Dec 6), or EM Wellness Queen Ocean View B&B+Spa (31 sqm, SGD 703 / ¥86,784 member, free cancel until Dec 8). Phase 2 Dec 15 to 23 (8N): THE NEST Naha Superior Twin (26 sqm, est. SGD 941 / ¥116,216).',
  },
  {
    id: 'shuri-entry',
    urgency: 'Urgent',
    title: 'Shuri Castle Reconstructed Seiden Timed Entry',
    detail:
      'Pre-book online entry slot (13:30 or 14:00) for Fri Dec 18 (Seiden Main Hall reopened Nov 23, 2026; ¥1,000 admission).',
  },
  {
    id: 'dining-res',
    urgency: 'Urgent',
    title: 'Book Yakiniku Ryukyu no Ushi & Agu Pork Dinners',
    detail:
      'Reserve Yakiniku Ryukyu no Ushi (Onna) online for Thu Dec 10 dinner; check/book Kafuku Onna (Sat Dec 12) and Nakijin Agu Shabu Chodoya (Thu Dec 17).',
  },
  {
    id: 'whale-tour',
    urgency: 'High',
    title: 'Book Sat Dec 19 Afternoon Whale Watching Opener',
    detail:
      'Choose Miegusuku Port afternoon tour (13:30–17:00) with free Naha hotel pickup and clear weather refund/reboard policy (Sun Dec 20, Mon Dec 21 & Tue Dec 22 are 3 backup windows).',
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
      'Check Scoot TR835 return checked baggage weight (matcha tins + Yachimun pottery + Ryukyu glass); pack neck pillow/eye mask for 1:50 AM red-eye, windbreaker (Kouri/Busena/boat), seasickness pills (Sat Dec 19 Whale Watching / Sun Dec 20 optional Zamami), phone car mount + USB-C car charger, Type A 2-pin plug, and bubble wrap.',
  },
  {
    id: 'airport-taxi',
    urgency: 'Before Departure',
    title: 'Day 13 Front-Desk 6:00 AM Taxi Pre-Booking',
    detail:
      'Pre-book 6:00 AM taxi to OKA Airport at Naha hotel front desk on Tue Dec 22 evening for Wed Dec 23 departure (skip this step if booking AquaKyara Option B 06:30 AM OKA Airport drop-off).',
  },
];
