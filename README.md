# Okinawa 2026 · 2-Base Holiday Planner

Interactive trip planner and map workspace for a 12-day Okinawa holiday (**Dec 10–21, 2026**), organized around a 2-base stay: **Phase 1 (North/Central, Dec 10–14)** and **Phase 2 (Naha City, Dec 14–21)**.

**Live site:** https://jeremylck.github.io/okinawa-2026/

## Features

- **Interactive Leaflet Map** (`src/components/MapPanel.tsx`): Pins shortlisted hotels, sightseeing spots, shopping hubs, matcha stops, food spots, and transit hubs with category filters, multiple basemaps (`esri-street`, `esri-topo`, `esri-sat`, `gsi-std`), and road-following OSRM routes (with curved-arc fallback).
- **Hotels Comparison** (`src/components/HotelsTab.tsx`): Compare Phase 1 and Phase 2 shortlisted stays, room sizes, parking, breakfast, and travel times to key destinations.
- **12-Day Itinerary** (`src/components/ItineraryTab.tsx`): Day-by-day schedule with locked-in Scoot flight details, weather sensitivity, and Plan B indoor alternatives.
- **Food & Matcha Trail** (`src/components/FoodTeaTab.tsx`): Curated Okinawan food (`Must-Visit` vs. `Hidden Gem`) and matcha stops with opening hours and closed-day indicators.
- **Cost Matrix** (`src/components/MatrixTab.tsx`): Dynamic SGD/JPY total trip cost calculator across hotel picks, car rental options, parking, and breakfast mornings.
- **Pre-Trip Checklist** (`src/components/ChecklistTab.tsx`): Urgency-grouped readiness and packing checklist persisted in `localStorage`.

## Local Development

```bash
npm install
npm run dev
```

To typecheck and build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD workflow
├── index.html                     # Entry HTML & Google Fonts
├── vite.config.ts                 # Vite config (base: './' for GitHub Pages)
├── tsconfig.json                  # Strict TypeScript configuration
└── src/
    ├── App.tsx                    # Root layout, tabs, and localStorage state
    ├── index.css                  # Tailwind CSS v4 & design tokens
    ├── components/                # UI tabs and Leaflet MapPanel
    ├── data/                      # Typed trip data (hotels, POIs, itinerary, rentals, checklist)
    └── utils/                     # Formatting, distance/arc helpers, OSRM routing cache
```

## Deployment (GitHub Pages)

Pushing to `main` or `master` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which runs `npm ci && npm run build` on Node 20 and deploys `./dist` to GitHub Pages.

## How to Update & Publish Changes (Step-by-Step)

Follow these steps whenever you want to make a change on your computer and publish it to the live website:

1. **Open the project folder in a terminal** (e.g., PowerShell or the VS Code / Antigravity terminal):
   ```powershell
   cd "c:\Users\jerem\Desktop\Jeremy Projects\okinawa-2026"
   ```
2. **Make your edits** (or ask Antigravity to edit the files for you — most trip data lives in `src/data/`).
3. **(Optional) Preview your changes locally** to make sure everything looks right:
   ```powershell
   npm run dev
   ```
   Open the local URL shown in the terminal (usually `http://localhost:5173`). Press `Ctrl + C` in the terminal when you're done previewing.
4. **Check that the site builds cleanly** (catches typos or broken code before publishing):
   ```powershell
   npm run build
   ```
5. **Save and upload your changes to GitHub**:
   ```powershell
   git add -A
   git commit -m "Describe what you changed"
   git push
   ```
   *(Example commit message: `git commit -m "Update Naha hotel pick and add matcha spot"`)*
6. **Wait ~1–2 minutes for GitHub to publish**:
   - GitHub automatically runs the **Deploy to GitHub Pages** workflow whenever you push to `main`.
   - You can watch the progress under the **Actions** tab on GitHub: https://github.com/jeremylck/okinawa-2026/actions
   - Once the green checkmark appears, refresh https://jeremylck.github.io/okinawa-2026/ to see your live update.
