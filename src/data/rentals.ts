import type { CarRentalOption } from './types';

export const CAR_RENTAL_OPTIONS: CarRentalOption[] = [
  {
    id: 'orix-sa-asahibashi',
    agency: 'ORIX Rent-A-Car',
    label: 'ORIX SA Compact · Asahibashi Drop-Off (Locked In)',
    scheduleLabel:
      'Thu Dec 10, 09:30 -> Tue Dec 22, 18:30 (13 days · 8 Naha parking nts · Ref W8365865)',
    totalJpy: 92180,
    days: 13,
    nahaParkingNights: 8,
    skipsDepartureTaxi: false,
    insuranceSummary:
      'CDW (¥14,300) + RAP / NOC zero-deductible & tire cover (¥8,580) — both joined',
    etcSummary:
      'ETC card rented (¥550; expressway tolls settled separately at drop-off)',
    dropoffSummary:
      'Asahibashi Station West Foreign Language Counter 1582 (2-3-1 Nishi, Naha · 08:00–19:00 · 3-min walk to THE NEST Naha · +¥3,300 one-way incl.)',
    isPreferred: true,
    isLockedIn: true,
    reservationNumber: 'W8365865',
    vehicleClass: 'SA CLASS Campaign SALE Limited Nonsmoking (Compact · 2 Adults, 0 child seats)',
    pickupLocation:
      'Naha Airport Dedicated foreign language counter (1558 · 1-1174 Toyosaki, 09:00–19:00, Tel 098-851-0543)',
    pickupHeading: 'Pick-Up · Thu Dec 10, 09:30',
    dropoffLocation:
      'Asahibashi Station West Dedicated foreign language counter (1582 · 2-3-1 Nishi, Naha, 08:00–19:00, Tel 098-866-0543)',
    dropoffHeading: 'Drop-Off · Tue Dec 22, 18:30',
    totalLabel: 'ORIX Total (tax incl.)',
    paymentMethod: 'Payment at the Rental Site (credit card preferred)',
    quickCheckIn: true,
    shuttleNote:
      'Airport pickup requested (Flight TR834, OKA Arrivals Gate A -> Stop 11 red ORIX bay, ~20 min) · Quick Check-In: Yes · 1-hr pickup hold window (until 10:30)',
    cancellationSummary:
      '6–3d prior: 20% · 2–1d: 30% · Pickup day: 50% of basic rate (max ¥12,000 excl. tax); online edits disabled',
    breakdown: {
      baseJpy: 65450,
      dropoffJpy: 3300,
      cdwJpy: 14300,
      rapJpy: 8580,
      etcJpy: 550,
    },
  },
];
