# Okinawa 2026 Trip Planner — Agent Guidelines

Interactive 2-base Okinawa holiday planner (Dec 10–23, 2026) built with React 19, TypeScript, Vite 6, Tailwind CSS v4, Leaflet, Phosphor Icons, and `vite-plugin-pwa`.

## Tech Stack & Commands

- **Package manager**: `npm` (`package-lock.json` is committed; CI uses `npm ci`). On Windows PowerShell with restricted execution policy, invoke `npm.cmd` / `npx.cmd`.
- **Dev server**: `npm run dev` (`vite`)
- **Lint**: `npm run lint` (`eslint .`)
- **Unit tests**: `npm test` (`vitest run`)
- **Typecheck & production build**: `npm run build` (`tsc -b && vite build`) — always run lint, test, and build after edits to verify TypeScript (`strict`, `noUnusedLocals`, `noUnusedParameters`), ESLint, Vitest, and Vite/PWA bundling.
- **Preview production build**: `npm run preview` (`vite preview`)

## Architecture & Key Files

- `index.html` & `public/favicon.svg` — Page title, PWA metadata, SVG icon, and Google Fonts (`Inter`, `Shippori Mincho`).
- `src/index.css` — Tailwind CSS v4 (`@import "tailwindcss";` + `@theme` tokens), CSS custom properties (`--phase1-kerama`, `--phase2-shuri`, category colors, `.tabular-nums`), and Leaflet overrides.
- `src/App.tsx` — Top-level state, URL hash tab sync (`itinerary | food | hotels | matrix | checklist`), lazy-loaded tabs/map, mobile list/map toggle, and debounced `localStorage` persistence (`okinawa-2026-planner-v1`).
- `src/data/` — Strictly typed static trip data:
  - `types.ts` — Shared TypeScript types (`Hotel`, `POI`, `ItineraryDay`, `FlightInfo`, `CarRentalOption`, `ChecklistItemDef`, `ActiveRoute`, etc.).
  - `pois.ts` (`POIS`, `POI_BY_ID`, `PoiId`), `hotels.ts` (`HOTELS`, `HotelId`), `itinerary.ts` (`FLIGHTS`, `ITINERARY_DAYS`), `rentals.ts` (`CAR_RENTAL_OPTIONS`), `checklist.ts` (`CHECKLIST_ITEMS`).
- `src/components/` — UI panels and subcomponents:
  - `icons.ts` — Direct CSR Phosphor icon re-exports for optimal tree-shaking.
  - `Header.tsx`, `HotelsTab.tsx`, `FoodTeaTab.tsx`, `MatrixTab.tsx`, `ChecklistTab.tsx`.
  - `ItineraryTab.tsx` + `itinerary/` (`FlightSummaryCard.tsx`, `TripProgressCard.tsx`, `ItineraryDayCard.tsx`).
  - `MapPanel.tsx` + `map/mapTemplates.ts` (basemaps, filter pills, marker icons, popup HTML builders).
- `src/utils/`:
  - `format.ts` — Currency conversion (`SGD_TO_JPY = 123.5`), formatting, Haversine distance, drive-time estimation, curved Bezier arcs, Google Maps links, `PHASE_COLORS`, and `MAP_CATEGORY_META`.
  - `persistence.ts` — Shared `PersistedState` sanitizer (`sanitizePersistedState`, `loadInitialState`, `parseImportedState`).
  - `itineraryRoute.ts` — Canonical day route builder (`buildDayRoutePlan`, `buildDayActiveRoute`) shared by Itinerary and Matrix tabs.
  - `routing.ts` — Keyless public OSRM road-routing client with lazy-hydrated `localStorage` LRU cache (`okinawa-2026-osrm-cache-v1`, max 60 entries), in-flight request deduplication, and graceful `null` fallback.
- `src/__tests__/` — Vitest suite (`dataIntegrity.test.ts`, `persistence.test.ts`, `itineraryRoute.test.ts`, `routing.test.ts`).

## Conventions & Invariants

- **Data integrity**: `PoiId` enforces compile-time consistency between `POIS` (`src/data/pois.ts`) and references in `itinerary.ts` and `hotels.ts`.
- **Persistence**: Keep `STORAGE_KEY = 'okinawa-2026-planner-v1'` backward-compatible and validate/migrate all persisted or imported JSON via `sanitizePersistedState()` in `src/utils/persistence.ts`.
- **External APIs & Offline**: The app is purely client-side and must work on static hosting without API keys. OSRM routing (`src/utils/routing.ts`) must fail gracefully to Haversine/curved-arc fallbacks, and `vite-plugin-pwa` handles offline precaching + tile/font runtime caching.
- **GitHub Pages deployment**:
  - `vite.config.ts` sets `base: './'` so asset paths and PWA manifest URLs resolve correctly on GitHub Pages subpaths (`/okinawa-2026/`). Do not change `base` to `/` unless switching to a custom root domain.
  - `.github/workflows/deploy.yml` runs lint, test, and build on Node 20 (`npm ci`, `npm run lint`, `npm test`, `npm run build`) and deploys `./dist` to GitHub Pages on pushes to `main` or `master` (and via `workflow_dispatch`).
  - `dist/` is gitignored; do not commit build artifacts.
