import type { ChecklistItemDef } from './types';

export const CHECKLIST_ITEMS: ChecklistItemDef[] = [
  {
    id: 'car-rental',
    urgency: 'Urgent',
    title: 'Car Rental: Book AquaKyara (or fallback agency)',
    detail: 'AquaKyara Compact (Dec 10, 09:30): Option A Naha hotel drop-off Sun Dec 20 18:00 (SGD 668 / ¥82,500) OR Option B OKA Airport drop-off Mon Dec 21 06:30 AM (SGD 695 / ¥85,800). Fallback: OTS (¥58,000 to ¥63,500) or Times C-1/C-2 (¥67,100 to ¥78,210).',
  },
  {
    id: 'hotels-book',
    urgency: 'Urgent',
    title: 'Confirm Phase 1 & Phase 2 Hotels (Low Inventory)',
    detail: 'Phase 1 Dec 10 to 14: Kafuu Condo Suite (70 sqm, SGD 770 / ¥95,060, 2 left) or REF Arena (SGD 581 / ¥71,800). Phase 2 Dec 14 to 21: THE NEST Naha Superior Twin (26 sqm, SGD 823 / ¥101,688, free cancel till Dec 12).',
  },
  {
    id: 'shuri-entry',
    urgency: 'Urgent',
    title: 'Shuri Castle Reconstructed Seiden Timed Entry',
    detail: 'Pre-book online entry slot for Wed Dec 16 (Seiden Main Hall reopened Nov 23, 2026; ¥1,000 admission).',
  },
  {
    id: 'dining-res',
    urgency: 'Urgent',
    title: 'Book Yakiniku Ryukyu no Ushi & Agu Pork Dinners',
    detail: 'Reserve Yakiniku Ryukyu no Ushi (Onna) online for Thu Dec 10 dinner; check/book Kafuku Onna (Sat Dec 12) and Nakijin Agu Shabu Chodoya (Thu Dec 17).',
  },
  {
    id: 'whale-tour',
    urgency: 'High',
    title: 'Book Sat Dec 19 Whale Watching Season Opener',
    detail: 'Choose Miegusuku Port morning tour with free Naha hotel pickup and clear weather refund/reboard policy (Sun Dec 20 is the backup morning).',
  },
  {
    id: 'tickets-discount',
    urgency: 'High',
    title: 'Pre-Buy Discounted Attraction Tickets',
    detail: 'Buy discounted Churaumi Aquarium tickets (OTS counter / konbini / Klook), Ryukyu Mura online ticket (cheaper than ¥2,000 gate), and Southeast Botanical Gardens Illumination ticket for Sun Dec 13.',
  },
  {
    id: 'docs-insurance',
    urgency: 'High',
    title: 'Driving Docs, Visit Japan Web & Rental Excess Insurance',
    detail: 'Pack AA Singapore 1949 Geneva IDP + Singapore physical driving licence + passports + Visit Japan Web QR codes. Ensure Singapore travel insurance covers >= SGD 500 (¥50,000) rental car excess for AquaKyara.',
  },
  {
    id: 'esim-cash-ic',
    urgency: 'High',
    title: 'Japan eSIM, JPY Cash & Transit Card Setup',
    detail: 'Install Japan eSIM before Dec 9 night departure; bring zero-FX card (YouTrip / Trust / Wise) + ¥30,000 to ¥50,000 JPY cash (soba shops, Makishi Market, coin parking, expressway tolls without ETC) + Apple Wallet Suica/ICOCA for Yui Rail.',
  },
  {
    id: 'packing-gear',
    urgency: 'Packing',
    title: 'Scoot Baggage & December Okinawa Car Gear',
    detail: 'Check Scoot TR835 return checked baggage weight (matcha tins + Yachimun pottery); pack neck pillow/eye mask for 1:50 AM red-eye, windbreaker (Manzamo/Kouri/boat), seasickness pills, phone car mount + USB-C car charger, Type A 2-pin plug, and bubble wrap.',
  },
  {
    id: 'airport-taxi',
    urgency: 'Before Departure',
    title: 'Day 11 Front-Desk 6:00 AM Taxi Pre-Booking',
    detail: 'Pre-book 6:00 AM taxi to OKA Airport at Naha hotel front desk on Sun Dec 20 evening (skip this step if booking AquaKyara Option B 06:30 AM OKA Airport drop-off).',
  },
];
