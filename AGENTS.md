# Okinawa 2026 Trip Planner — Agent Guidelines

Interactive 2-base Okinawa holiday planner (Dec 10–21, 2026) built with React 19, TypeScript, Vite 6, Tailwind CSS v4, Leaflet, and Phosphor Icons.

## Tech Stack & Commands

- **Package manager**: `npm` (`package-lock.json` is committed; CI uses `npm ci`).
- **Dev server**: `npm run dev` (`vite`)
- **Typecheck & production build**: `npm run build` (`tsc -b && vite build`) — always run this after edits to verify both TypeScript (`strict`, `noUnusedLocals`, `noUnusedParameters`) and Vite bundling.
- **Preview production build**: `npm run preview` (`vite preview`)

## Architecture & Key Files

- `index.html` — Page title and Google Fonts (`Outfit`, `Work Sans`).
- `src/index.css` — Tailwind CSS v4 (`@import "tailwindcss";`) and CSS custom properties (`--phase1-blue`, `--phase2-orange`, category colors, `.tabular-nums`).
- `src/App.tsx` — Top-level state, tab navigation (`hotels | itinerary | food | matrix | checklist`), mobile list/map toggle, and `localStorage` persistence (`okinawa-2026-planner-v1`).
- `src/data/` — Strongly typed static trip data:
  - `types.ts` — Shared TypeScript types (`Hotel`, `POI`, `ItineraryDay`, `CarRentalOption`, `ChecklistItemDef`, `ActiveRoute`, etc.).
  - `hotels.ts` (`HOTELS`), `pois.ts` (`POIS`, `POI_BY_ID`), `itinerary.ts` (`FLIGHTS`, `ITINERARY_DAYS`), `rentals.ts` (`CAR_RENTAL_OPTIONS`), `checklist.ts` (`CHECKLIST_ITEMS`).
- `src/components/` — UI panels (`Header.tsx`, `MapPanel.tsx`, `HotelsTab.tsx`, `ItineraryTab.tsx`, `FoodTeaTab.tsx`, `MatrixTab.tsx`, `ChecklistTab.tsx`).
- `src/utils/`:
  - `format.ts` — Currency conversion (`SGD_TO_JPY = 123.5`), formatting, Haversine distance, drive-time estimation, curved Bezier arcs, Google Maps links, and category colors.
  - `routing.ts` — Keyless public OSRM road-routing client with `localStorage` cache (`okinawa-2026-osrm-cache-v1`, max 60 entries) and graceful `null` fallback to curved arcs on network failure/timeout.

## Conventions & Invariants

- **Data integrity**: Keep `POI` IDs referenced in `itinerary.ts` and `hotels.ts` (`keyDestinations[].poiId`) consistent with `POI_BY_ID` in `src/data/pois.ts`.
- **Persistence**: Do not silently break the shape of `PersistedState` under `okinawa-2026-planner-v1` in `src/App.tsx` without merging defaults cleanly in `loadInitialState()`.
- **External APIs**: The app is purely client-side and must work on static hosting without API keys. Any route fetching via OSRM (`src/utils/routing.ts`) must fail gracefully to Haversine/curved-arc fallbacks.
- **GitHub Pages deployment**:
  - `vite.config.ts` sets `base: './'` so asset paths resolve correctly on GitHub Pages subpaths (`/okinawa-2026/`). Do not change `base` to `/` unless switching to a custom root domain.
  - `.github/workflows/deploy.yml` builds with Node 20 (`npm ci && npm run build`) and deploys `./dist` to GitHub Pages on pushes to `main` or `master` (and via `workflow_dispatch`).
  - `dist/` is gitignored; do not commit build artifacts.
