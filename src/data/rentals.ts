import type { CarRentalOption } from './types';

export const CAR_RENTAL_OPTIONS: CarRentalOption[] = [
  {
    id: 'aquakyara-opt-a',
    agency: 'AquaKyara (Preferred)',
    label: 'AquaKyara · Option A (Hotel Drop-Off)',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (12 days · 8 Naha parking nts · verified Dec 6)',
    totalJpy: 97500,
    days: 12,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary:
      'Standard insurance + NOC exemption included (max ¥50,000 deductible; pair w/ SG travel insurance excess cover)',
    etcSummary:
      'No ETC card rental (onboard reader installed; pay cash/card at expressway booths)',
    dropoffSummary:
      'Flexi handover at OKA Airport & Naha hotel (confirm ¥0 OKA/Naha handover vs Chatan Flexi placeholder via WhatsApp)',
    isPreferred: true,
  },
  {
    id: 'aquakyara-opt-b',
    agency: 'AquaKyara (Preferred)',
    label: 'AquaKyara · Option B (06:30 Airport)',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Wed Dec 23, 06:30 AM (12 days · 9 Naha parking nts · verified Dec 6 · skips taxi)',
    totalJpy: 100800,
    days: 12,
    nahaParkingNights: 9,
    skipsDepartureTaxi: true,
    insuranceSummary:
      'Standard insurance + NOC exemption included (max ¥50,000 deductible; pair w/ SG travel insurance excess cover)',
    etcSummary: 'No ETC card rental (pay cash/card at expressway booths)',
    dropoffSummary:
      'Flexi OKA Airport 06:30 AM handover (+¥3,300 out-of-hours fee 06:00–08:45 included; skips Dec 23 6:00 AM taxi; confirm OKA drop-off via WhatsApp)',
    isPreferred: true,
  },
  {
    id: 'ots-basic',
    agency: 'OTS Rent-a-Car',
    label: 'OTS Compact · Basic Safety + ETC',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 8 Naha parking nts · verified Dec 6 · manual form confirmation)',
    totalJpy: 66800,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary: 'CDW + Basic NOC (capped ¥6,600)',
    etcSummary: 'Flat-rate ETC card included (¥3,000)',
    dropoffSummary:
      'Toyosaki Main Office (09:00–19:00; manual Microsoft Form confirmation)',
  },
  {
    id: 'ots-premium',
    agency: 'OTS Rent-a-Car',
    label: 'OTS Compact · Premium Safety + ETC',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 8 Naha parking nts · verified Dec 6 · manual form confirmation)',
    totalJpy: 72300,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary: 'CDW + NOC + unlimited tires & towing (capped ¥12,100)',
    etcSummary: 'Flat-rate ETC card included (¥3,000)',
    dropoffSummary:
      'Toyosaki Main Office (09:00–19:00; manual Microsoft Form confirmation)',
  },
  {
    id: 'times-c1',
    agency: 'Times Car Rental',
    label: 'Times C-1 Compact · Super Safety',
    scheduleLabel:
      "Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 8 Naha parking nts · verified Dec 6 · New Year's Holiday Plan)",
    totalJpy: 79200,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary:
      "Super Safety Pack bundled ¥0 extra (New Year's Holiday Plan 0000008197; zero-deductible CDW + NOC)",
    etcSummary: 'No ETC card rental in Okinawa (pay cash/card at expressway booths)',
    dropoffSummary:
      'Naha Airport branch (09:00–18:00 sharp; instant online booking)',
  },
  {
    id: 'times-c2',
    agency: 'Times Car Rental',
    label: 'Times C-2 Hybrid · Super Safety',
    scheduleLabel:
      "Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 8 Naha parking nts · verified Dec 6 · New Year's Holiday Plan)",
    totalJpy: 92290,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary:
      "Super Safety Pack bundled ¥0 extra (New Year's Holiday Plan 0000008197; zero-deductible CDW + NOC)",
    etcSummary: 'No ETC card rental in Okinawa (pay cash/card at expressway booths)',
    dropoffSummary:
      'Naha Airport branch (09:00–18:00 sharp; instant online booking)',
  },
  {
    id: 'orix-sa-asahibashi',
    agency: 'ORIX Rent-A-Car (Top Pick)',
    label: 'ORIX SA · Asahibashi Drop-Off',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 8 Naha parking nts · verified Dec 6 · Foreign Language Counter sale)',
    totalJpy: 92180,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary: 'CDW (¥14,300) + RAP / NOC zero-deductible (¥8,580)',
    etcSummary: 'ETC card rented (¥550)',
    dropoffSummary:
      'Asahibashi Station West Foreign Language Counter 1582 (Autumn & Winter Special Sale · verified Dec 6; +¥3,300 one-way, 3 min walk to THE NEST Naha, 08:00–19:00; std rack ¥131,670)',
    isPreferred: true,
  },
  {
    id: 'orix-sa-airport',
    agency: 'ORIX Rent-A-Car',
    label: 'ORIX SA · Airport Return',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 8 Naha parking nts · verified Dec 6 · Foreign Language Counter sale)',
    totalJpy: 88880,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary: 'CDW (¥14,300) + RAP / NOC zero-deductible (¥8,580)',
    etcSummary: 'ETC card rented (¥550)',
    dropoffSummary:
      'Toyosaki Naha Airport Foreign Language Counter 1558 (Autumn & Winter Special Sale · verified Dec 6; free shuttle, 09:00–19:00; std rack ¥128,370)',
  },
  {
    id: 'toyota-c1',
    agency: 'Toyota Rent a Car',
    label: 'Toyota C1 · Double Protection + ETC',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 8 Naha parking nts · verified Dec 6)',
    totalJpy: 136620,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary:
      'Double Protection (CDW ¥14,300 + NOC zero-deductible ¥7,150 = ¥21,450)',
    etcSummary: 'ETC card rented (¥550)',
    dropoffSummary:
      'Naha Airport Shop (Akamine, 08:00–20:00; EN rack rate ¥136,620; JP member 10% off est. ¥125,158)',
  },
];
