# Okinawa 2026 · 2-Base Holiday Planner

Interactive trip planner and map workspace for a 14-day / 13-night Okinawa holiday (**Dec 10–23, 2026**), organized around a 2-base stay: **Phase 1 (Onna / North & Central, Dec 10–14, 4N)** and **Phase 2 (Naha City, Dec 14–23, 9N)**.

**Live site:** https://jeremylck.github.io/okinawa-2026/

## Features

- **Interactive Leaflet Map** (`src/components/MapPanel.tsx`): Pins shortlisted hotels, sightseeing spots, shopping hubs, matcha stops, food spots, and transit hubs with category filters, multiple basemaps (`esri-street`, `esri-topo`, `esri-sat`, `gsi-std`), and road-following OSRM routes (with curved-arc fallback).
- **14-Day Itinerary** (`src/components/ItineraryTab.tsx`): Day-by-day schedule with locked-in Scoot flight details (`TR834` / `TR835`), weather sensitivity, Plan B swaps, and progress/skip tracking that updates day route loops.
- **Food & Matcha Trail** (`src/components/FoodTeaTab.tsx`): Curated Okinawan food (`Must-Visit` vs. `Hidden Gem`) and matcha stops with opening hours, closed-day indicators, and visited tracking.
- **Hotels Comparison** (`src/components/HotelsTab.tsx`): Phase 1 and Phase 2 stay specifications, room sizes, parking, breakfast, and live OSRM travel times to key destinations.
- **Cost Matrix** (`src/components/MatrixTab.tsx`): Dynamic SGD/JPY total trip cost calculator across hotel picks, car rental options, parking, breakfast mornings, and estimated total trip driving time.
- **Pre-Trip Checklist** (`src/components/ChecklistTab.tsx`): Urgency-grouped readiness and packing checklist with JSON backup export/import, persisted in `localStorage`.
- **Offline-Ready PWA**: Built with `vite-plugin-pwa` to precache the app shell and cache viewed map tiles and fonts for on-the-ground mobile use.

## Local Development

```bash
npm install
npm run dev
```

To lint, run unit tests, and typecheck/build for production:

```bash
npm run lint
npm test
npm run build
npm run preview
```

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Actions lint, test, build & Pages deploy
├── index.html                     # Entry HTML, PWA metadata & Google Fonts
├── public/favicon.svg             # App icon & PWA maskable icon
├── vite.config.ts                 # Vite config (base: './', chunk splitting, VitePWA)
├── tsconfig.json                  # Strict TypeScript configuration
├── eslint.config.js               # ESLint 9 flat config
└── src/
    ├── App.tsx                    # Root layout, lazy tabs, URL hash sync & debounced persistence
    ├── index.css                  # Tailwind CSS v4 @theme tokens & Leaflet overrides
    ├── components/                # UI tabs, icons barrel, itinerary cards & MapPanel
    ├── data/                      # Strictly typed trip data (hotels, POIs, itinerary, rentals, checklist)
    ├── utils/                     # Formatting, persistence sanitization, route planning & OSRM LRU cache
    └── __tests__/                 # Vitest data integrity, persistence, routing & itinerary tests
```

## Deployment (GitHub Pages)

Pushing to `main` or `master` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which runs `npm ci`, `npm run lint`, `npm test`, and `npm run build` on Node 20 and deploys `./dist` to GitHub Pages. Pull requests run lint, test, and build checks without deploying.

## How to Update & Publish Changes (Step-by-Step)

1. **Open the project folder in a terminal**:
   ```powershell
   cd "c:\Users\jerem\Desktop\Jeremy Projects\okinawa-2026"
   ```
2. **Make your edits** (most trip data lives in `src/data/`).
3. **(Optional) Preview your changes locally**:
   ```powershell
   npm run dev
   ```
4. **Verify lint, tests, and production build**:
   ```powershell
   npm run lint
   npm test
   npm run build
   ```
5. **Save and upload your changes to GitHub**:
   ```powershell
   git add -A
   git commit -m "Describe what you changed"
   git push
   ```
6. **Wait ~1–2 minutes for GitHub to publish** under https://github.com/jeremylck/okinawa-2026/actions and refresh https://jeremylck.github.io/okinawa-2026/.
