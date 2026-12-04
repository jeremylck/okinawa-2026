import type { CarRentalOption } from './types';

export const CAR_RENTAL_OPTIONS: CarRentalOption[] = [
  {
    id: 'aquakyara-opt-a',
    agency: 'AquaKyara (Preferred)',
    label: 'AquaKyara · Option A (Hotel Drop-Off)',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (12 days · 7 Naha parking nts · est. +2d extension)',
    totalJpy: 99000,
    days: 12,
    nahaParkingNights: 7,
    skipsDepartureTaxi: false,
    insuranceSummary:
      'Standard insurance + NOC exemption included (max ¥50,000 deductible; pair w/ SG travel insurance excess cover)',
    etcSummary:
      'No ETC card rental (onboard reader installed; pay cash/card at expressway booths)',
    dropoffSummary:
      '¥0 Flexi handover at OKA Airport & Naha hotel (WhatsApp instructions 1–2 days prior; re-quote for Dec 22)',
    isPreferred: true,
  },
  {
    id: 'aquakyara-opt-b',
    agency: 'AquaKyara (Preferred)',
    label: 'AquaKyara · Option B (06:30 Airport)',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Wed Dec 23, 06:30 AM (13 days · 8 Naha parking nts · skips taxi)',
    totalJpy: 102300,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: true,
    insuranceSummary:
      'Standard insurance + NOC exemption included (max ¥50,000 deductible; pair w/ SG travel insurance excess cover)',
    etcSummary: 'No ETC card rental (pay cash/card at expressway booths)',
    dropoffSummary:
      'Flexi OKA Airport 06:30 AM handover (+¥3,300 out-of-hours fee included; skips Dec 23 6:00 AM taxi; re-quote for Dec 23)',
    isPreferred: true,
  },
  {
    id: 'ots-basic',
    agency: 'OTS Rent-a-Car',
    label: 'OTS Compact · Basic Safety + ETC',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 7 Naha parking nts · est. +2d extension)',
    totalJpy: 66800,
    days: 13,
    nahaParkingNights: 7,
    skipsDepartureTaxi: false,
    insuranceSummary: 'CDW + Basic NOC (capped ¥6,600)',
    etcSummary: 'Flat-rate ETC card included (¥3,000)',
    dropoffSummary:
      'Toyosaki Main Office (next to Ashibinaa; manual Microsoft Form request; re-quote for Dec 22)',
  },
  {
    id: 'ots-premium',
    agency: 'OTS Rent-a-Car',
    label: 'OTS Compact · Premium Safety + ETC',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 7 Naha parking nts · est. +2d extension)',
    totalJpy: 72300,
    days: 13,
    nahaParkingNights: 7,
    skipsDepartureTaxi: false,
    insuranceSummary: 'CDW + NOC + unlimited tires & towing (capped ¥12,100)',
    etcSummary: 'Flat-rate ETC card included (¥3,000)',
    dropoffSummary:
      'Toyosaki Main Office (next to Ashibinaa; manual Microsoft Form request; re-quote for Dec 22)',
  },
  {
    id: 'times-c1',
    agency: 'Times Car Rental',
    label: 'Times C-1 Compact · Super Safety',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 7 Naha parking nts · est. +2d extension)',
    totalJpy: 79300,
    days: 13,
    nahaParkingNights: 7,
    skipsDepartureTaxi: false,
    insuranceSummary: 'Super Safety Pack included (zero-deductible CDW + NOC)',
    etcSummary: 'No ETC card rental in Okinawa (pay cash/card at expressway booths)',
    dropoffSummary:
      'Naha Airport branch (closes 18:00 sharp; instant online booking; re-quote for Dec 22)',
  },
  {
    id: 'times-c2',
    agency: 'Times Car Rental',
    label: 'Times C-2 Hybrid · Super Safety',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 7 Naha parking nts · est. +2d extension)',
    totalJpy: 92430,
    days: 13,
    nahaParkingNights: 7,
    skipsDepartureTaxi: false,
    insuranceSummary: 'Super Safety Pack included (zero-deductible CDW + NOC)',
    etcSummary: 'No ETC card rental in Okinawa (pay cash/card at expressway booths)',
    dropoffSummary:
      'Naha Airport branch (closes 18:00 sharp; instant online booking; re-quote for Dec 22)',
  },
  {
    id: 'orix-sa-asahibashi',
    agency: 'ORIX Rent-A-Car',
    label: 'ORIX SA · Asahibashi Drop-Off',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 7 Naha parking nts · est. +2d extension)',
    totalJpy: 132030,
    days: 13,
    nahaParkingNights: 7,
    skipsDepartureTaxi: false,
    insuranceSummary: 'CDW + RAP (NOC zero-deductible)',
    etcSummary: 'ETC card rented (¥550)',
    dropoffSummary:
      'Asahibashi Station West (+¥3,300 one-way, 3 min walk to THE NEST Naha, open till 19:00; re-quote for Dec 22)',
  },
  {
    id: 'orix-sa-airport',
    agency: 'ORIX Rent-A-Car',
    label: 'ORIX SA · Airport Return',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 7 Naha parking nts · est. +2d extension)',
    totalJpy: 128730,
    days: 13,
    nahaParkingNights: 7,
    skipsDepartureTaxi: false,
    insuranceSummary: 'CDW + RAP (NOC zero-deductible)',
    etcSummary: 'ETC card rented (¥550)',
    dropoffSummary:
      'Toyosaki Naha Airport Site (free shuttle, open till 19:00; re-quote for Dec 22)',
  },
  {
    id: 'toyota-c1',
    agency: 'Toyota Rent a Car',
    label: 'Toyota C1 · Double Protection + ETC',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:00 (13 days · 7 Naha parking nts · est. +2d extension)',
    totalJpy: 136920,
    days: 13,
    nahaParkingNights: 7,
    skipsDepartureTaxi: false,
    insuranceSummary: 'Double Protection (CDW + NOC zero-deductible)',
    etcSummary: 'ETC card rented (¥550)',
    dropoffSummary:
      'Naha Airport Shop (Akamine, open till 20:00; re-quote for Dec 22)',
  },
];
