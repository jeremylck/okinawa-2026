# Prompt for Antigravity: Build an Interactive Okinawa 2-Base Holiday Planner (Dec 10–21, 2026)

Build a polished, responsive, interactive web application for planning a couple's (2 adults) 11-night / 12-day holiday from **Singapore (SIN) to Okinawa, Japan (OKA)** on **December 10–21, 2026**.

---

## 1. Trip Constraints & Locked-In Flight Schedule (Scoot)
- **Travelers:** 2 adults (Singapore-based, right-hand drive experience; will carry AA Singapore 1949 IDP + ETC card).
- **Currency Toggle:** Support live toggling between **SGD ($)** and **JPY (¥)** (use `1 SGD = 123.5 JPY`).
- **Locked-In Flights (Display prominently in header & a dedicated Flight Timeline card):**
  - **Sector 1 (SIN -> OKA · Scoot TR834):** Prep on Wed Dec 9 night at Changi Airport (dinner, shopping, board by 1:00 AM). Flight departs **Thu Dec 10, 01:50 AM SGT** and arrives **08:00 AM JST**.
  - **Sector 2 (OKA -> SIN · Scoot TR835):** Mon Dec 21 — Wake up 5:00 AM -> Leave Naha hotel by 6:00 AM -> Arrive OKA International Terminal by 6:30 AM -> Board by 8:30 AM -> Flight departs **09:15 AM JST**, lands **13:40 PM SGT**.
- **Trip Priorities:**
  - **High Priorities:** Shopping (malls, outlets, indie/pottery lanes), **matcha shopping (tins/powders) & noteworthy matcha latte cafes**, **Okinawan specialty food** (both universally acclaimed must-visits and hidden gems), and **core sightseeing** (Aquarium, Shuri Castle, Ryukyu Mura, Okinawa World, Botanical Gardens, Zoo, American Village, Whale Watching).
  - **Exclusions:** No diving or snorkelling (too cold in December).
  - **Optional Activity:** High-speed ferry day trip to **Zamami Island** from Tomari Port (weather-dependent).
- **2-Base Accommodation Strategy (11 Nights Total):**
  - **Phase 1 (4 Nights: Dec 10–14):** Stay North / Central Okinawa so northern drives (Churaumi Aquarium, Nakijin, Kouri Island) are short.
  - **Phase 2 (7 Nights: Dec 14–21):** Stay in Naha for shopping, food/izakayas, car-free exploration, whale watching, and an easy 6:00 AM departure to OKA Airport on Dec 21.
- **Breakfast Strategy (Good-to-Have · À La Carte Front-Desk Add-On):**
  - A strong hotel breakfast buffet is a **good-to-have**, but **not needed every morning** (e.g., relaxed late-morning departures on Days 2–4, Naha brunch spots like Pork Tamago Onigiri and TEN Matcha & Bagel, and Day 12's 05:00 wake-up before breakfast opens).
  - Book **Room-Only** rates and purchase breakfast **à la carte at the front desk** on select mornings (confirmed available for staying guests at all shortlisted hotels with buffets). Factor optional Phase 1 (`0–4` mornings) and Phase 2 (`0–6` usable mornings) breakfast counts into the Cost Simulator.
- **Rental Car Strategy (Full 11-Day Rental — Thu Dec 10, 09:30 -> Sun Dec 20, 18:00 or Mon Dec 21, 06:30; Quotes Verified Dec 3, 2026; `1 SGD = 123.5 JPY`):**
  - Pick up a **Compact Hatchback / Hybrid** (Toyota Yaris / Aqua Hybrid / Honda Fit e:HEV / Nissan Note — avoid 660cc Kei cars for Okinawa Expressway + 2 large suitcases) right on arrival Thu Dec 10 (~9:30 AM) and keep it for the **entire trip**.
  - With standard agencies (OTS/Times/ORIX/Toyota), since TR835 departs at 9:15 AM on Mon Dec 21 before rental counters open, return the car on **Sun Dec 20 evening (~6:00 PM)** (includes **6 nights Naha hotel parking** Dec 14–20) and take a pre-booked 6:00 AM taxi to OKA Airport on Dec 21. With **AquaKyara Option B**, you can alternatively drop the car off **right at OKA Airport at 06:30 AM on Mon Dec 21 (+¥3,300 out-of-hours fee)**, skipping the airport taxi (adds 1 extra night of Naha parking).
  - **Verified Official Quotes (tax incl.):**
    - **Aqua Kyara Car Rental Okinawa (`aquakyara.com` · PREFERRED PICK — 24/7 Flexi Airport/Hotel Handover):**
      - **Option A — Dec 10 (09:30) -> Sun Dec 20 (18:00), Flexi Naha Hotel Drop-Off:** Compact (4-pax, Fit e:HEV / Vitz class) = **SGD 668 (¥82,500)** (~SGD 61/day; ¥0 Flexi delivery/drop-off fee in Naha + 6 nights Naha parking).
      - **Option B — Dec 10 (09:30) -> Mon Dec 21 (06:30 AM), Early OKA Airport Drop-Off:** **SGD 695 (¥85,800)** (= ¥82,500 + ¥3,300 out-of-hours fee for 06:00–08:45; skips the 6:00 AM Dec 21 airport taxi; adds 1 extra night of Naha parking = 7 nights total).
      - *Insurance & Caveats:* Comprehensive insurance + **NOC exemption** included as standard (max ¥50,000 vehicle-damage deductible, no zero-deductible add-on — pair with Singapore travel insurance rental-car excess cover); **no ETC card rental** (pay cash/card at expressway booths); WhatsApp handover instructions sent 1–2 days prior; Stripe payment.
    - **OTS Rent-a-Car (Toyosaki Main Office · Cheapest Overall):** Compact (Yaris/Fit/Note e-POWER/Roomy) w/ CDW + Basic NOC (capped ¥6,600) + Flat-Rate ETC (¥3,000) = **SGD 470 (¥58,000)** (~SGD 43/day); w/ Premium Safety Pack (capped ¥12,100) + ETC = **SGD 514 (¥63,500)** (~SGD 47/day). *(Caveat: Currently uses a manual Microsoft Form request with email confirmation — apply early & keep a backup; open till 19:00.)*
    - **Times Car Rental (Naha Airport · Best Instant-Booking Zero-Deductible Value):** *New Year's Holiday Plan w/ Super Safety Pack (CDW+NOC)* — **C-1 Compact** = **SGD 543 (¥67,100)** (~SGD 49/day); **C-2 Hybrid Compact** = **SGD 633 (¥78,210)** (~SGD 58/day). *(Caveat: No ETC card rental in Okinawa — pay cash/card at expressway booths; Naha Airport branch closes 18:00 sharp; no Naha city drop-off.)*
    - **ORIX Rent-A-Car (Toyosaki Airport / Asahibashi Naha City Drop-Off):** SA Compact w/ CDW + RAP/NOC + ETC = **SGD 883 (¥109,010)** Airport return, or **SGD 909 (¥112,310)** with **Asahibashi Station West one-way drop-off** (+¥3,300, 3-min walk to `N2` THE NEST Naha, open till 19:00); EA Hybrid = **SGD 1,030 (¥127,160)** Airport return.
    - **Toyota Rent a Car (Naha Airport / Akamine):** C1 Compact w/ Double Protection + ETC = **SGD 939 (¥115,940)**; C2 Hybrid (Yaris Hybrid/Aqua) = **SGD 1,051 (¥129,800)** (+¥2,200 to guarantee exact model; open till 20:00; ¥0 one-way fee to Omoromachi DFS which closes 18:00).
  - Use **AquaKyara (Option A: SGD 668 / ¥82,500, or Option B: SGD 695 / ¥85,800)** as the **default selected car option** in the Cost Simulator, with a selector to compare against OTS, Times, ORIX, and Toyota.

---

## 2. Shortlisted Hotels (Pin All 9 on the Map)

Color-code Phase 1 hotels in **Blue (`P1`–`P5`)** and Phase 2 hotels in **Orange (`N1`–`N4`)**, with a gold highlight ring on the two top value picks. Clicking any hotel pin or card must display pricing (nightly + phase total), room size, parking, laundry, breakfast buffet availability & front-desk à la carte price, pros/cons, and draw travel routes with driving/transit times to itinerary destinations.

### Phase 1: North / Central Options (4 Nights: Dec 10–14)
*(Official website public Room-Only rates for 2 adults, taxes & service charges included, checked Dec 3, 2026; converted at `1 SGD = 123.5 JPY`.)*
1. **`P5` — Kafuu Resort Fuchaku Condo Hotel (Onna Village)** `[TOP RECOMMENDED #1 VALUE PICK]`
   - Coords: `26.4622, 127.8109` | Rate: **SGD 192/nt (¥23,765/nt) · Total 4 nts: SGD 770 (¥95,060)** | Rating: 4.5 | Room: **70 sqm (`Suite Condo Building`, Long Stay RO — 2 rooms left; Hotel Bldg under renovation)**
   - Parking: Free lot | Laundry: In-room washer/dryer (Condo Wing)
   - Breakfast: **Full resort buffet (front-desk/walk-in OK)** — **¥3,025/adult** (SGD 24.50/adult · **SGD 49 / ¥6,050 per couple/morning**)
   - Pros: Unbeatable space-for-money (2.5x–3x larger than Chatan/Naha options), in-room laundry & kitchenette, closest shortlisted base to Churaumi Aquarium & Ryukyu Mura, and 4–6 min to Ryukyu no Ushi Wagyu & Kafuku Agu Pork.
   - Cons: Quiet resort coast at night (short 5-min drive to Route 58 restaurants); fewer malls right outside than Chatan.
2. **`P1` — Vessel Hotel Campana Okinawa (Chatan / American Village)**
   - Coords: `26.3155, 127.7554` | Rate: **SGD 288/nt (¥35,600/nt) · Total 4 nts: SGD 1,153 (¥142,400)** *(Member: SGD 1,095 / ¥135,280)* | Rating: 4.5 | Room: **30 sqm (`Main Bldg Deluxe Ocean View Twin`, 30% OFF Time Sale RO — 1 room left)**
   - Parking: Free multi-storey lot | Laundry: Coin laundry on-site
   - Breakfast: **Acclaimed Okinawan local buffet (7:00–10:30 AM, front-desk/walk-in OK for guests)** — **¥2,000/adult** (SGD 16.20/adult · **SGD 32 / ¥4,000 per couple/morning**)
   - Pros: Steps to American Village dining, GOEN MATCHA & Sunset Beach; ocean-view public bath great in December; spotless & reliable.
   - Cons: Pricier per sqm than Kafuu; ~1 hr 18 min drive to Churaumi Aquarium; Sunset Beach renovation visible from ocean-view rooms; 10% immediate cancellation fee within 7 days.
3. **`P4` — REF Okinawa Arena by Vessel Hotels (Okinawa City / Highway IC)**
   - Coords: `26.3292, 127.7924` | Rate: **SGD 145/nt (¥17,950/nt) · Total 4 nts: SGD 581 (¥71,800)** *(Member: SGD 552 / ¥68,210; Run-of-House 17–23 sqm: SGD 523 / ¥64,600)* | Rating: 4.5 | Room: **23.3 sqm (`Standard Room | Shower Booth`, Standard RO — 25–31 sqm sold out)**
   - Parking: Free lot | Laundry: Coin laundry + public bath & sauna
   - Breakfast: **Top-rated "Shiawase Asagohan" Okinawan buffet (front-desk/walk-in OK for guests)** — **¥2,000/adult** (SGD 16.20/adult · **SGD 32 / ¥4,000 per couple/morning**)
   - Pros: Best budget road-trip base right next to Okinawa-Minami IC (~1 hr 5 min to Aquarium); top-rated breakfast; 6–12 min drive to Zoo, Botanical Gardens, AEON Rycom & American Village.
   - Cons: No walkable dinner strip (FamilyMart only); request non-highway room to avoid traffic noise; shower booth only in 23.3 sqm room (2F public bath available); 10% immediate cancellation fee within 7 days.
4. **`P2` — oile by Zayra Resorts (Chatan / Araha Beach — Tatami Floor)**
   - Coords: `26.3069, 127.7592` | Rate: **SGD 113/nt (¥13,950/nt) · Total 4 nts: SGD 452 (¥55,800)** | Rating: 4.5 | Room: **25 sqm (`Deluxe Double 2F–4F`, 40% OFF Consecutive Nights + free light breakfast — 1 room left; 5F–8F is SGD 498 / ¥61,560)**
   - Parking: Free on-site | Laundry: Coin laundry
   - Breakfast: **No full buffet** — complimentary light breakfast only (8:00–10:00 AM: pastries & coffee included free; ¥0)
   - Pros: Intimate 44-room boutique hotel with lowest verified Phase 1 rate; calm walk across from Araha Beach; 5-min drive to American Village.
   - Cons: Compact 25 sqm rooms for large luggage; no full hot breakfast buffet; rooftop pool closed Nov–Mar; ~1 hr 20 min to Aquarium; 100% cancellation fee within 7 days (non-refundable now); no housekeeping during stay.
5. **`P3` — RIHGA Royal Resort Okinawa Chatan (Next to AEON)**
   - Coords: `26.3142, 127.7597` | Rate: **SGD 1,195/nt (¥147,626/nt) · Total 4 nts: SGD 4,781 (¥590,504)** *(Member: SGD 4,555 / ¥562,496 — standard 42–84 sqm rooms & Room-Only plans SOLD OUT)* | Rating: 4.2 | Room: **128 sqm (`Emerald Suite`, Club Floor w/ Breakfast & Lounge — only 2 suites left)**
   - Parking: Mechanical garage (slow at peak) | Laundry: In-room washer/dryer
   - Breakfast: **Upscale buffet at GRILL & DINING AURDIA (walk-in OK, ¥4,428/adult · SGD 72 / ¥8,856 per couple)** — already included in the only remaining Emerald Suite plan
   - Pros: Large serviced suites right next to AEON Chatan & American Village.
   - Cons: All standard 42–84 sqm rooms and Room-Only plans are sold out for Dec 10–14 (only 128 sqm Emerald Suite remains); 2026 opening teething issues (inconsistent housekeeping, room dampness, slow mechanical garage); Kafuu offers cleaner value for a fraction of the price.

### Phase 2: Naha City Base Options (7 Nights: Dec 14–21)
*(Official website public Room-Only rates for 2 adults, taxes & service charges included, checked Dec 3, 2026; converted at `1 SGD = 123.5 JPY`.)*
6. **`N2` — THE NEST Naha (Nishi / Asahibashi)** `[TOP RECOMMENDED NAHA PAIRING]`
   - Coords: `26.2121, 127.6736` | Rate: **SGD 118/nt (¥14,527/nt) · Total 7 nts: SGD 823 (¥101,688)** *(Premier Twin 26 sqm w/ shower booth only: SGD 114/nt · SGD 798 / ¥98,596, 1 room left)* | Rating: 4.1 | Room: **26 sqm (`Superior Twin`, bath w/ washing area, Consecutive Stay RO)**
   - Parking: ¥1,800/nt (cheaper coin lots across street) | Laundry: Self-service laundry
   - Breakfast: **Modern hotel buffet (front-desk/walk-in OK)** — **¥1,980/adult** (SGD 16.03/adult · **SGD 32 / ¥3,960 per couple/morning**)
   - Pros: Best Naha space-to-price ratio when booking the 26 sqm Superior Twin; newer stylish design; complimentary afternoon happy hour; 8-min taxi to OKA Airport for 6:00 AM Dec 21 run; 2-min walk to Jack's Steak House; 5 min to Asahibashi Monorail.
   - Cons: 12–15 min walk (or 2 rail stops) to Kokusai-dori; skip entry-level compact double rooms.
7. **`N1` — Nest Hotel Naha Kumoji (Kumoji / Miebashi)**
   - Coords: `26.2185, 127.6826` | Rate: **SGD 154/nt (¥19,057/nt) · Total 7 nts: SGD 1,080 (¥133,400)** | Rating: 4.4 | Room: **20 sqm (`Double Room`, Standard Plan w/ 13:00 Check-out RO — 2 rooms left; Standard Twin sold out)**
   - Parking: Car-lift ¥1,500/nt | Laundry: Laundry + lounge w/ coffee
   - Breakfast: **Japanese/Western & Okinawan buffet (front-desk voucher OK)** — **¥1,500/adult** (SGD 12.15/adult · **SGD 24 / ¥3,000 per couple/morning**)
   - Pros: Best central walkability — 5–10 min walk to Kokusai-dori, Makishi Market, Miebashi Station, Yunangi, SUGURI Matcha & Tomari Port.
   - Cons: Tighter 20 sqm rooms for ~SGD 36/nt more than THE NEST; some rooms have transparent glass bathroom doors.
8. **`N3` — Nest Hotel Naha Nishi (Nishi)**
   - Coords: `26.2116, 127.6712` | Rate: **SGD 119/nt (¥14,706/nt) · Total 7 nts: SGD 834 (¥102,940)** *(Member: SGD 808 / ¥99,846)* | Rating: 4.1 | Room: **21 sqm (`Triple Room`, Standard RO — all 15–19 sqm rooms sold out)**
   - Parking: Mechanical garage ¥1,500/nt (slow) | Laundry: Coin laundry
   - Breakfast: **Japanese/Western buffet (front-desk ticket OK)** — **¥1,500/adult** (SGD 12.15/adult · **SGD 24 / ¥3,000 per couple/morning**)
   - Pros: Near monorail & konbini; 8-min taxi to airport.
   - Cons: Costs slightly more than THE NEST Naha (26 sqm) down the street because smaller rooms are sold out; older property; mechanical garage wait times.
9. **`N4` — Tissage Hotel Naha (Nishi / Port)**
   - Coords: `26.2145, 127.6695` | Rate: **SGD 104/nt (¥12,880/nt) · Total 7 nts: SGD 730 (¥90,160)** | Rating: 4.1 | Room: **18 sqm (`Twin Room – Simmons Beds`, 5+ Consecutive Nights RO — 13–15 sqm Doubles sold out)**
   - Parking: ¥1,500/nt outdoor (cheaper lots nearby) | Laundry: Washer/dryer (~¥500/load)
   - Breakfast: **Okinawan/Japanese/Western buffet (front-desk ticket OK)** — **¥1,500/adult** (SGD 12.15/adult · **SGD 24 / ¥3,000 per couple/morning**)
   - Pros: Lowest nightly cost in Naha; 7-min taxi to OKA Airport; 6-min walk to Miegusuku Whale Watching Port.
   - Cons: Smallest standard rooms (tight with shopping luggage); 15-min walk to monorail & 22+ min walk to Kokusai-dori.

---

## 3. All Points of Interest to Pin & Categorize

### Transit & Ports (`transit`)
- **Naha International Airport (OKA)** (`26.2048, 127.6459`) — Locked-in TR834 / TR835 flights.
- **Miegusuku Port — Humpback Whale Watching** (`26.2149, 127.6656`) — 2026–27 season officially opens **Sat Dec 19** (~3 hr tours, free Naha hotel pickup from major operators; choose operator with refund/reboard policy).
- **Tomari Port — Zamami Island Ferry** (`26.2248, 127.6845`) — Optional ~50-min Queen Zamami high-speed ferry on a calm, sunny day.

### Sightseeing (`sight`)
- **Okinawa Churaumi Aquarium** (`26.6943, 127.8780`) — Must-see; afternoon visit (14:45–17:45) avoids midday tour buses (last entry 17:30, closes 18:30).
- **Bise-Fukugi Tree Road** (`26.7042, 127.8803`) — 5 min past Aquarium; shaded coastal bike/stroll.
- **Nakijin Castle Ruins (UNESCO)** (`26.6908, 127.9301`) — Quiet hilltop Ryukyu stone ruins (closes 18:00).
- **Kouri Island & Bridge** (`26.7061, 128.0196`) — 2 km bridge over turquoise water.
- **Cape Manzamo** (`26.5049, 127.8502`) — Iconic cliff walk for golden hour & sunset (~17:38; windy in Dec).
- **Ryukyu Mura** (`26.4287, 127.7819`) — Traditional Ryukyu village along Route 58 (9:30 AM–5:00 PM; ¥2,000 gate, cheaper online).
- **Yachimun no Sato** (`26.4048, 127.7676`) — Yomitan pottery village (great for handmade matcha chawan bowls).
- **Southeast Botanical Gardens** (`26.3772, 127.8068`) — Nightly Tropical Illumination (5:00–10:00 PM); visit **Sun Dec 13 (17:30–20:00)** before Christmas surge pricing starts Dec 19.
- **Okinawa Zoo & Museum** (`26.3270, 127.8065`) — Open Sun till 21:00 (Closed Tue); 5–10 min from AEON Rycom & Botanical Gardens.
- **American Village (Chatan)** (`26.3161, 127.7575`) — Boardwalk shopping, Christmas lights & sunset.
- **Shuri Castle** (`26.2170, 127.7195`) — Reconstructed Seiden (Main Hall) reopened Nov 23, 2026! Admission ¥1,000; **must pre-book timed entry online** (e.g., 13:30 or 14:00 slot on Wed Dec 16).
- **Okinawa World & Gyokusendo Cave** (`26.1394, 127.7501`) — Rainproof 1 km underground limestone cave (last entry 16:00) + 14:30 Super Eisa drum show.
- **Ojima Island (Ou Island)** (`26.1289, 127.7719`) — Southern fishing island for fresh seafood, mozuku tempura & harbor cats.
- **Umikaji Terrace Senagajima** (`26.1772, 127.6437`) — White cliffside terrace for sunset (~17:38) & OKA plane spotting.
- **Cat Café MOFF 沖縄国際通り店** (`26.2148, 127.6795`) — 3F JMF Bldg on Kokusai-dori (open till 20:00; weekday price cap ~¥2,100).

### Shopping Hubs (`shop`)
- **AEON MALL Okinawa Rycom** (`26.3144, 127.7960`) — Mega mall + LUPICIA + NIPPONCHA WORKS.
- **PARCO CITY (Urasoe)** (`26.2618, 127.6987`) — Premier oceanfront mall + LUPICIA + nana's green tea.
- **Minatogawa Stateside Town** (`26.2665, 127.7155`) — Indie cafes, cane-sugar bakeries & boutiques.
- **Okinawa Outlet Mall Ashibinaa** (`26.1592, 127.6572`) — 100+ outlets right next to airport rental drop-off lots.
- **Kokusai-dori & Ukishima Street** (`26.2151, 127.6852`) — Main Naha souvenir boulevard + cool vintage/indie lane.
- **Makishi Public Market & Covered Arcades** (`26.2144, 127.6888`) — Fresh seafood downstairs cooked upstairs + surrounding food & shopping lanes.

### Matcha Shopping & Latte Trail (`matcha` — 8 Pins)
Include a tip callout explaining that Kyoto flagships (Ippodo/Marukyu) do not have standalone Okinawa shops, so hit LUPICIA, NIPPONCHA WORKS, and RYUBO for ceremonial tins, and try Okinawa's signature **Kokuto (Black Sugar) Matcha Lattes**:
1. **LUPICIA (PARCO CITY 1F & AEON Rycom 2F)** (`26.2623, 127.6994`) — Best spot to buy Japanese ceremonial matcha tins & Okinawa-exclusive teas.
2. **RYUBO Dept Store (B1F & 2F, Kumoji)** (`26.2143, 127.6793`) — B1F Japanese tea counters for Uji/Kyoto gift tins + 2F Resort Dept Store.
3. **Matcha Cafe SUGURI** (`26.2135, 127.6882`) — 4.8★ near Makishi Market (opened June 2026); hand-whisked Uji Kokuto Matcha Latte (Closed Thu & Sun; open 10–12 & 1–4:30 PM).
4. **USUMASA SUNNYDAY** (`26.2141, 127.6879`) — 4.8★ on Kokusai-dori; open daily till midnight; ¥750 Matcha Kokuto Latte & Uji soft serve.
5. **点 - TEN - Matcha & Bagel Cafe** (`26.2175, 127.6957`) — 4.9★ hidden gem outside Sakaemachi Market; 7:00 AM–1:00 PM (Mon, Thu, Fri, Sun).
6. **GOEN MATCHA (American Village)** (`26.3168, 127.7574`) — 4.6★ dedicated matcha stand in Chatan (1:00–9:30 PM).
7. **NIPPONCHA WORKS (AEON Rycom 2F)** (`26.3139, 127.7968`) — Whisked matcha/hojicha lattes + tea tins.
8. **UCHINA CAFÉ BUKU-BUKU (Yachimun Street)** (`26.2121, 127.6927`) — 4.6★ bonus traditional whipped-foam Ryukyu Bukubuku-cha (closes 17:00, Closed Tue; note Tsuboya Pottery Museum is closed for renovation).

### Okinawan Specialty Food (`food` — 14 Pins, Tagged Must-Visit vs. Hidden Gem)
1. **OKINAWA SOBA EIBUN** (`26.2134, 127.6912`) — Must-Visit modern loaded Okinawa soba (Naha).
2. **Kishimoto Shokudo** (`26.6562, 127.8891`) — Must-Visit 1905 wood-ash soba + Jushi rice (Motobu, 12 min from Aquarium; closed Wed).
3. **Tetsukono Soba** (`26.6989, 127.9022`) — Hidden Gem 4.6★ Motobu soba alternative (Closed Wed–Thu).
4. **Kouri Shrimp** (`26.6975, 128.0209`) — Must-Visit ocean-view garlic butter shrimp (Kouri Island; closes 16:00).
5. **Yakiniku Ryukyu no Ushi (Onna)** (`26.4478, 127.8045`) — Must-Visit 4.9★ Okinawan/Motobu Wagyu (4 min from Kafuu; reserve online!).
6. **Kafuku Onna — Agu Pork Shabu** (`26.4694, 127.8241`) — Hidden Gem 4.9★ pure Yanbaru Agu pork shabu-shabu (6 min from Kafuu).
7. **Hamaya Soba (Chatan)** (`26.3292, 127.7462`) — Local Legend clear-broth soft nankotsu soki soba.
8. **Taco Rice Cafe Kijimuna (Chatan)** (`26.3164, 127.7570`) — Must-Visit fluffy Omutaco taco rice.
9. **Yunangi (Naha)** (`26.2148, 127.6820`) — Must-Visit traditional Ryukyu tavern (Goya Champuru, Rafute, Jimami Tofu, Squid Ink Soba; closed Sun; queue 4:40 PM).
10. **Nakijin Agu Shabu Chodoya (Naha)** (`26.2165, 127.6946`) — Hidden Gem 4.8★ Nakijin Agu pork hotpot near Sakaemachi.
11. **Shuri Soba** (`26.2168, 127.7176`) — Hidden Gem steps from Shuri Castle (11:00–14:00 only, sells out early; closed Thu & Sun).
12. **Pork Tamago Onigiri (Makishi)** (`26.2146, 127.6887`) — Must-Visit Okinawan breakfast (get Goya Tempura).
13. **Ayumi Sata Andagi (Makishi 2F)** (`26.2143, 127.6889`) — Hidden Gem Okinawan brown sugar donuts.
14. **Jack's Steak House** (`26.2135, 127.6732`) — Must-Visit 1953 Naha steak institution (2 min walk from THE NEST Naha; closed Wed).

---

## 4. 12-Day Timed Itinerary Schedule (Dec 10–21, 2026)
Build clickable day cards that draw the sequential daily loop on the map, tagged with Driving/Flexible mode, weather sensitivity, and a rainy/windy Plan B swap. **Every timed itinerary item must include a Done checkbox and a Skip toggle (`localStorage` persisted) with an overall Trip Activity Progress bar**, and plotting a day's route omits any item marked Skipped:

- **Day 1 · Thu Dec 10 (Phase 1 · Arrival, Chatan & Check-In):**
  - `08:00` Land at Naha Airport (Scoot TR834) -> `09:30` Pick up rental car & drive north -> `10:30` Early lunch at Hamaya (opens 10:00; cash only) -> `11:45` Stroll American Village -> `13:00` Matcha latte at GOEN MATCHA (right at 13:00 opening) -> `14:15` Drive north to Onna Village (optional konbini/San-A run) -> `15:00` Check in at Kafuu Resort & unwind from red-eye -> `19:00` Dinner at Ryukyu no Ushi (reserve online).
- **Day 2 · Fri Dec 11 (Phase 1 · Motobu & Afternoon Aquarium):**
  - `11:30` Depart Kafuu -> `12:15` Lunch at Kishimoto Shokudo (or Tetsukono Soba nearby; both open 11:00) -> `13:30` Walk or bike Bise-Fukugi Tree Road -> `14:45–17:45` Okinawa Churaumi Aquarium (avoids midday tour buses; last entry 17:30, closes 18:30) -> `18:30` Casual dinner in Nago or Onna.
- **Day 3 · Sat Dec 12 (Phase 1 · Kouri Island, Ruins & Sunset Cliffs · High Weather Sensitivity):**
  - `11:30` Depart Kafuu -> `12:30` Drive across Kouri Bridge & lunch at KOURI SHRIMP (closes 16:00) -> `14:30` Nakijin Castle Ruins (closes 18:00) -> `16:45` Cape Manzamo for golden hour & sunset (~17:38) -> `19:00` Dinner at Kafuku Onna Agu Pork Shabu-Shabu (reserve). *(Plan B: indoor Ryukyu Mura craft huts + AEON Rycom + NIPPONCHA WORKS + Kafuku dinner.)*
- **Day 4 · Sun Dec 13 (Phase 1 · Zoo, Mega Mall & Pre-Surge Lights):**
  - `12:00` Okinawa Zoo & Museum (open Sun till 21:00) -> `14:30` AEON MALL Okinawa Rycom (LUPICIA 2F, NIPPONCHA WORKS & late lunch) -> `17:30–20:00` Southeast Botanical Gardens Tropical Illumination (before Dec 19 surge pricing).
- **Day 5 · Mon Dec 14 (Transfer South · Unrushed Transfer):**
  - `10:45` Check out of Kafuu -> `11:00` Ryukyu Mura (10 min away) -> `13:30` Yachimun no Sato (browse kilns & matcha chawan bowls) -> `16:00` PARCO CITY (LUPICIA 1F, nana's green tea, shopping & dinner — skips 5–7 PM Naha rush hour) -> `19:30` Check in at THE NEST Naha.
- **Day 6 · Tue Dec 15 (Phase 2 · South Coast Loop & Outlets):**
  - `12:00` Okinawa World & Gyokusendo Cave (last cave entry 16:00; catch 14:30 Super Eisa show) -> `15:15` Ojima Island (fresh seafood/mozuku tempura + harbor cats) -> `16:45` Umikaji Terrace Senagajima (sunset ~17:38 + plane spotting) -> `18:15` Okinawa Outlet Mall Ashibinaa (closes 20:00) -> `20:30` Dinner at Jack's Steak House (2-min walk from hotel; closes 22:30).
- **Day 7 · Wed Dec 16 (Phase 2 · Shuri Castle & Kokusai-dori Matcha):**
  - `11:30` Early lunch at Shuri Soba (11:00–14:00, sells out early; closed Thu/Sun) -> `13:00` Shuri Castle (book 13:30 or 14:00 Seiden timed slot online) -> `15:15` Kokusai-dori & Matcha Cafe SUGURI (afternoon session 13:00–16:30; closed Thu/Sun) -> `16:40` Queue for Yunangi (opens 17:00; closed Sun) -> `20:00` Late-night matcha & soft serve at USUMASA SUNNYDAY (open till midnight).
- **Day 8 · Thu Dec 17 (Phase 2 · Markets, Pottery Lane & Sakaemachi):**
  - `11:30` Brunch at Pork Tamago Onigiri (Makishi) -> `12:15` Makishi Public Market & Ayumi Sata Andagi (2F) -> `13:45` Late lunch at OKINAWA SOBA EIBUN -> `15:15` Yachimun Street & UCHINA CAFÉ BUKU-BUKU (closes 17:00; Tsuboya Pottery Museum closed for renovation) -> `19:00` Dinner at Nakijin Agu Shabu Chodoya & Sakaemachi Arcade (reserve).
- **Day 9 · Fri Dec 18 (Phase 2 · Cafes, Shopping & Cat Café MOFF — or Optional Ferry · High Weather Sensitivity):**
  - `11:30` Brunch at TEN Matcha & Bagel Cafe (closes 13:00; open Mon/Thu/Fri/Sun) -> `13:00` Minatogawa Stateside Town -> `15:15` RYUBO Dept Store (B1F tea tins) & Ukishima Street -> `16:45–18:15` Cat Café MOFF 沖縄国際通り店 (open till 20:00; weekday price cap ~¥2,100) -> `19:00` Open Naha dinner. *(Optional Plan B early swap: check in at Tomari Port by `08:30` for `09:00–17:10` Zamami Island ferry, and move Cat Café MOFF to Day 10 at `17:15`.)*
- **Day 10 · Sat Dec 19 (Phase 2 · Afternoon Whale Watching Opener · High Weather Sensitivity):**
  - `11:00` Relaxed brunch (or morning SUGURI Matcha 10:00–12:00 if missed on Wed; closed Sun) -> `13:00` Check in at Miegusuku Port for Afternoon Whale Watching (`13:30–16:30/17:00`) -> `17:15` Kokusai-dori stroll (or backup slot for Cat Café MOFF if you took the Zamami ferry on Day 9) & dinner. *(Plan B: move Whale Watching to Sun Dec 20 `13:00` backup; cover PARCO CITY / AEON Rycom + SUGURI + Cat Café MOFF.)*
- **Day 11 · Sun Dec 20 (Phase 2 · Weather Backup, Final Haul & Car Return):**
  - `11:30` TEN Matcha & Bagel Cafe (open Sun till 13:00) -> `13:00` Afternoon Whale Watching weather backup (or final Don Quijote / PARCO CITY / Makishi souvenir run) -> `18:00` Return rental car (AquaKyara Option A — skip if using Option B 06:30 AM airport drop-off) -> `19:30` Farewell dinner in Naha -> `21:00` Pre-book 06:00 AM airport taxi at front desk & pack early.
- **Day 12 · Mon Dec 21 (Departure):**
  - `05:00` Wake up -> `06:00` Taxi to airport (or drive for 06:30 AM AquaKyara Option B drop-off) -> `06:30` Arrive Naha Airport International Terminal -> `08:30` Board Scoot TR835 (`09:15 JST -> 13:40 SGT`).

---

## 5. Pre-Trip Booking & Readiness Checklist (Persisted in `localStorage`)
Include an interactive, checkable pre-trip readiness checklist with urgency tags and notes fields:
- **[URGENT] Car Rental — Decide Agency, Car Class & Book (Dec 10 ~9:30 AM -> Dec 20 ~6:00 PM or Dec 21 ~6:30 AM):**
  - **Preferred Pick — AquaKyara (`aquakyara.com`):** Compact (Fit e:HEV / Vitz class, 4-pax) w/ free Naha Flexi Airport/Hotel handover, standard insurance + NOC exemption (¥50,000 max deductible, no ETC card): **Option A** Dec 10 09:30 -> Sun Dec 20 18:00 Hotel Drop-Off = **SGD 668 (¥82,500)**, OR **Option B** Dec 10 09:30 -> Mon Dec 21 06:30 AM OKA Airport Drop-Off = **SGD 695 (¥85,800)** (includes ¥3,300 out-of-hours fee; skips 6:00 AM taxi).
  - **Alternatives (incl. CDW+NOC zero-deductible):** **OTS Rent-a-Car** (SGD 470–514 / ¥58,000–¥63,500 incl. ETC at Toyosaki, manual form request), **Times Car Rental** (instant online booking, C-1 Compact SGD 543 / ¥67,100 or C-2 Hybrid SGD 633 / ¥78,210 incl. Super Safety Pack; no ETC card, Airport closes 18:00), **ORIX** (SGD 883–909 / ¥109,010–¥112,310 w/ optional Asahibashi city drop-off till 19:00), or **Toyota Rent a Car** (SGD 939–1,051 / ¥115,940–¥129,800, open till 20:00).
  - Select car class: **Compact Hatchback / Hybrid** (Toyota Yaris / Aqua Hybrid / Honda Fit / Nissan Note — avoid 660cc Kei cars for Okinawa Expressway + 2 large suitcases).
  - Confirm **Insurance & ETC Plan:** For AquaKyara, ensure Singapore travel insurance covers ≥SGD 500 (¥50,000) rental car excess; prepare cash/credit card for expressway toll booths since AquaKyara/Times do not rent ETC cards (or reserve ETC if switching to OTS/ORIX/Toyota).
- **[URGENT] Confirm Hotels (Low Inventory):** Book Phase 1 (`P5` Kafuu — 2 rooms left; or `P4` REF Arena) and Phase 2 (`N2` THE NEST Naha — Superior Twin, free cancel till Dec 12).
- **[URGENT] Shuri Castle Seiden Timed Entry:** Pre-book `13:30` or `14:00` online slot for **Wed Dec 16** (newly reopened Nov 23, 2026).
- **[URGENT] Dining Reservations:** Reserve **Yakiniku Ryukyu no Ushi (Onna)** online for **Thu Dec 10 dinner** (4 min from Kafuu), plus check/book **Kafuku Onna (Agu Pork Shabu)** for Sat Dec 12 and **Nakijin Agu Shabu Chodoya (Naha)** for Thu Dec 17.
- **[HIGH] Whale Watching Tour (Sat Dec 19):** Book season-opener afternoon tour (`13:30–16:30/17:00`) from Miegusuku Port with free Naha hotel pickup & clear **refund/reboard policy** (Day 11 Sun Dec 20 `13:00` is the weather backup).
- **[HIGH] Discounted Attraction Tickets:** Pre-buy **Churaumi Aquarium** discounted tickets (OTS counter / konbini / Klook), **Ryukyu Mura** online ticket (cheaper than ¥2,000 gate), and **Southeast Botanical Gardens** Illumination ticket (Sun Dec 13 before Dec 19 surge pricing).
- **[HIGH] Driving & Entry Docs:** AA Singapore **1949 Geneva IDP** + Singapore physical driving licence + passports + **Visit Japan Web** immigration/customs QR codes + **Travel Insurance** (include **rental car excess cover ≥SGD 500 / ¥50,000** for AquaKyara's ¥50,000 deductible, plus Scoot delays, medical & weather cancellations).
- **[HIGH] Connectivity, Cash & Transit Setup:** Buy & install **Japan eSIM / Pocket Wi-Fi** before Dec 9 night departure; prepare zero-FX card (YouTrip/Trust/Wise) + **¥30,000–¥50,000 JPY cash** (for cash-only soba shops, Makishi Market, coin parking & expressway tolls if no ETC) + **Apple Wallet Suica/PASMO/ICOCA** (or contactless Visa/MC) for Yui Rail.
- **[PACKING] Scoot TR834/TR835 & December Okinawa Gear:** Verify return checked baggage allowance (for matcha tins, Yachimun pottery & snacks); pack neck pillow/eye mask for the 1:50 AM red-eye before driving at 9:30 AM, windbreaker/light jacket (windy at Manzamo, Kouri & boat decks), **seasickness pills** (Dec 18 Zamami / Dec 19 Whale Watching), **phone car mount + USB-C car charger**, **Type A (2-flat-pin) plug adapter**, and bubble wrap/pouch for pottery.
- **[BEFORE DEPARTURE] Day 11 Taxi Pre-Booking:** Pre-book **6:00 AM taxi** at Naha hotel front desk on Sun Dec 20 evening for Mon Dec 21 OKA Airport run *(skip if booking AquaKyara Option B 06:30 AM OKA Airport drop-off)*.

---

## 6. Required Interactive UI & Technical Architecture
- **Map Engine & Keyless Tiles (CRITICAL):** Use **Leaflet** (or MapLibre) with **keyless, sandbox-safe basemaps** — default to **Esri World Street Map** (`https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}`), with a basemap switcher for **Esri Topo**, **Esri Satellite Imagery**, and **Japan GSI Standard** (`https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png`). **Do NOT use CARTO** (requires API key) or **OpenStreetMap standard tiles** (blocked in embedded previews).
- **Road-Following Routing & Timing Parity:** Use the keyless **OSRM public driving API** (`router.project-osrm.org/route/v1/driving`) cached in `localStorage` (`okinawa-2026-osrm-cache-v1`) to render Google Maps–style white-cased road polylines with real distance (`km`) and driving minutes, synced across sidebar pills and map time pills (preserving `walk` and `rail` durations without overriding them, and gracefully falling back to curved Bezier arcs when offline).
- **Workspace Layout & Mobile Map Safety:** Split view on desktop (left scrollable 5-tab sidebar + right full-height interactive map) with a clean List/Map toggle button on mobile screens. On mobile (`<1024px`), tapping a POI pill, destination route, or day card automatically switches to Map view, and all `fitBounds` / `flyTo` / popup calls are guarded by `ResizeObserver` + container visibility checks (`invalidateSize` + safe padding) so Leaflet never renders blank/corrupted bounds when toggled.
- **5 Sidebar Tabs:**
  1. **Hotels (9):** Shows the `#1 Recommended Value Pick` banner, grouped Phase 1 & Phase 2 hotel cards. Clicking a hotel expands pros/cons, parking/laundry, breakfast buffet & front-desk à la carte price, prefetches road driving times for its destinations, and renders routes + time pills on the map. Clicking any single destination isolates that specific route.
  2. **12-Day Plan:** Shows the Locked-In Flights card and overall **Trip Activity Progress** bar at the top, followed by 12 clickable day cards with **timed activity rows, Done checkboxes, Skip toggles (`localStorage` persisted)**, clickable POI pills with weekday closed-day guards, weather sensitivity badges, and Plan B swaps. Clicking a day plots the sequential road loop starting from the active Phase 1 or Phase 2 base hotel (omitting skipped stops; Day 1 starts at OKA and checks into Phase 1, Day 5 transfers from Phase 1 to Phase 2).
  3. **Food & Tea:** Sub-tabs for **Matcha Trail (8)** and **Okinawa Food (14)**, with area filters (`All`, `North`, `Central`, `Naha`), visited check-offs, and 1-tap Japanese name copy for car GPS. Clicking any card flies to the pin, opens its popup, and draws the synced road route from the active Phase 1 (North/Central) or Phase 2 (Naha) hotel.
  4. **Combo & Value Matrix:** Interactive dropdowns to pick 1 Phase 1 Hotel + 1 Phase 2 Hotel, select **Car Rental Agency / Class** (defaulting to **AquaKyara Dec 10–20** vs. **AquaKyara Dec 10–21 06:30 AM** + 6 or 7 nights Naha parking, with comparisons for OTS, Times, ORIX, and Toyota), adjust **À La Carte Breakfast Buffet mornings** (Phase 1: `0–4` mornings; Phase 2: `0–6` usable mornings, excluding Dec 21 5 AM departure), live-calculate combined Hotel + Breakfast + Car + Parking totals (in SGD or JPY) + estimated total trip driving hours, and render a **Room Size vs. Price ($/sqm) & Breakfast Buffet Value Matrix** table highlighting why Kafuu Resort + THE NEST Naha wins on value.
  5. **Checklist:** Persistent (`localStorage`) Pre-Trip Booking & Readiness Checklist covering Car Rental (agency, car class, CDW+NOC, ETC card, return branch), Hotels, Shuri Castle timed entry, Ryukyu no Ushi reservation, Whale Watching, AA 1949 IDP / Visit Japan Web, eSIM/cash, packing gear, and Day 11 airport taxi — with completion progress bar, inline booking confirmation notes, and JSON export/import backup.
- **Floating Map Controls:** Category filter pills (`All`, `Hotels`, `Sights`, `Shop`, `Matcha`, `Food`, `Port/Air`), `Clear Routes`, `Reset View`, active route summary banner, and clean toast notifications (no native browser `alert()` calls).