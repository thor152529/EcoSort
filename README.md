# EcoSort — Smart Waste Segregation & Sustainability Analytics

## Problem Statement

Improper household waste segregation mixes organic, dry recyclable, plastic, and hazardous e-waste streams before collection, reducing material recovery rates and increasing landfill contamination. Urban citizens often lack fast, point-of-disposal guidance mapped to local bin categories (Green, Blue, E-waste Collection), while municipal operators need aggregated telemetry on stream composition and citizen participation.

**EcoSort** provides a mobile-first waste classification web app (with bilingual English/Hindi support, Firebase Auth/Firestore persistence, local demo fallback, and a municipal operations dashboard) engineered to keep classification deterministic, transparent, and testable offline without fabricating live AI or municipal telemetry.

## System Architecture

```mermaid
flowchart TD
    User["Citizen Mobile UI (React + Vite + Tailwind)"] --> Scan["ScanScreen (Image Upload + Scenario Selector)"]
    Scan --> Classifier["Metadata & Deterministic Classifier (src/firebase/ai.ts)"]
    Classifier --> Result["Bin Routing + Eco Points (+10 to +25 pts)"]
    Result --> Auth["Firebase Anonymous / Email Auth (src/firebase/auth.ts)"]
    Auth -->|"Online"| Firestore["Cloud Firestore Transaction (users + scans + pickupRequests)"]
    Auth -->|"Offline Fallback"| Local["localStorage Demo History (ecosort-demo-history)"]
    Firestore --> Profile["Profile, Rewards & Impact Screens (EN / HI i18n)"]
    Local --> Profile
    Admin["Municipal Operations Console (/admin)"] --> Charts["Recharts Analytics (Trends, Heatmap, Leaderboard)"]
```

## Key Engineering Fixes & Improvements

- **Deterministic Classification Pipeline**: Added `classifyWasteByMetadata` in [src/firebase/ai.ts](src/firebase/ai.ts) to map filename material cues (PET/plastic, organic/peel, e-waste/charger, dry packaging) to bin categories, honor explicit user scenario selection, and fall back deterministically via seed hashing.
- **UI & JSX Defect Fixes**: Resolved literal escaped newline tokens (`\n`) and broken template interpolation (`${...}`) in [src/components/mobile/screens/ScanScreen.tsx](src/components/mobile/screens/ScanScreen.tsx), typed form event handlers in [src/TestSignup.tsx](src/TestSignup.tsx), and fixed CSS `@import` ordering in [src/index.css](src/index.css) for warning-free production builds.
- **Automated Testing & Benchmarking**: Replaced placeholder tests with real unit tests in [src/test/example.test.ts](src/test/example.test.ts) and added [scripts/benchmark.mjs](scripts/benchmark.mjs) to measure classification accuracy, throughput, and production bundle size.

## Evaluation & Benchmark Results

Measured locally on Node.js v24.20.0 (`vitest run`, `vite build`, and `scripts/benchmark.mjs`):

| Metric | Measured Value | Scope / Notes |
| --- | --- | --- |
| Unit Test Suite (`vitest run`) | **4 / 4 passed** (14 ms test exec, 7.92 s total) | Bin mapping, keyword routing, scenario override, seed determinism |
| Labeled Metadata Suite Accuracy | **8 / 8 (100.0%)** | 8 representative image filenames across `wet`, `dry`, `plastic`, `e-waste` |
| Classifier Throughput (20,000 items) | **535,723 items/s** (37.33 ms total) | Mixed metadata + deterministic hash classifications |
| Production Build (`vite build`) | **24.92 s** (2,403 modules) | `dist/assets`: 2 files, `1,334.8 KB` uncompressed (`364.85 KB` gzip) |

## Exact Terminal Output

```text
> vite_react_shadcn_ts@0.0.0 test
> vitest run

 RUN  v3.2.4 C:/Users/Hp/github-audit/EcoSort

 ✓ src/test/example.test.ts (4 tests) 14ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  11:53:50
   Duration  7.92s (transform 505ms, setup 1.03s, collect 128ms, tests 14ms, environment 2.99s, prepare 2.24s)

✓ 2403 modules transformed.
dist/index.html                     1.95 kB │ gzip:   0.69 kB
dist/assets/index-gwnI-wso.css     75.68 kB │ gzip:  13.11 kB
dist/assets/index-Cz3Uh2fB.js   1,290.04 kB │ gzip: 351.74 kB
✓ built in 24.92s

=== EcoSort Classification & Bundle Benchmark ===
[SAMPLE] pet_plastic_bottle_01.jpg -> Plastic Bottle (plastic, Blue Bin, +15 pts)
[SAMPLE] banana_peel_kitchen.png -> Banana Peel (wet, Green Bin, +12 pts)
[SAMPLE] food_scraps_compost.webp -> Food Scraps (wet, Green Bin, +11 pts)
[SAMPLE] cardboard_shipping_box.jpg -> Cardboard Box (dry, Blue Bin, +10 pts)
[SAMPLE] old_smartphone_cracked.jpg -> Old Smartphone (e-waste, E-waste Collection, +25 pts)
[SAMPLE] usb_charger_cable.png -> USB Charger (e-waste, E-waste Collection, +22 pts)
[SAMPLE] aluminium_soda_can.jpg -> Aluminium Can (dry, Blue Bin, +14 pts)
[SAMPLE] glass_jam_jar.png -> Glass Jar (dry, Blue Bin, +13 pts)
[EVAL] Labeled metadata suite accuracy: 8/8 (100.0%)
[BENCH] Classifier throughput (20000 items): 37.33 ms (535723 items/s)
[BENCH] Category distribution: { plastic: 3732, 'e-waste': 5065, wet: 4981, dry: 6222 }
[INFO] Catalog items: 8
[BUILD] dist/assets files=2, totalSizeKB=1334.8 KB
```

## One-Command Setup

```bash
npm install && npm test && npm run build && npm run bench
```

Start the development server locally:

```bash
npm run dev
```
