# ESA Copilot

A bilingual (English/Spanish) app that helps families using state education savings account (ESA) scholarships keep every receipt, budget, deadline and reimbursement in one place. Supports **Florida PEP and FES-UA** (Step Up For Students / AAA) and **Texas TEFA**.

> **Not affiliated** with Step Up For Students, AAA Scholarship Foundation, the Florida Department of Education, the Texas Comptroller, Odyssey or ClassWallet. Not legal, tax or financial advice. Program rules change every year; always verify against official handbooks.

<p>
<img src="docs/app-store/screenshots/en-2-dashboard.png" width="200" alt="Dashboard with budget per student">
<img src="docs/app-store/screenshots/en-3-suggestion.png" width="200" alt="Receipt with suggested category">
<img src="docs/app-store/screenshots/en-4-portal-helper.png" width="200" alt="What to enter in the scholarship portal">
<img src="docs/app-store/screenshots/es-2-dashboard.png" width="200" alt="Dashboard in Spanish">
</p>

## What it does (v0.1)
- **Students:** first name, grade, county, program, school year, award. No birth dates, ID numbers or diagnoses.
- **Receipts:** photo or PDF (camera or file, 10 MB max) and details. **Category suggestion** with matched words, confidence and an eligibility hint ("likely eligible / check the purchasing guide / likely not eligible"), never "approved".
- **Portal copy helper:** exactly what to type into EMA/Odyssey, with copy buttons.
- **Request status:** Draft → Ready → Submitted → Pending → Approved/Denied → Paid; **one appeal** enforced; "Paid in marketplace" for TEFA.
- **Dashboard:** awarded, deposited, spent, pending, not submitted, left to plan, spending by category, expected deposits, $24k balance-cap warning.
- **Deadlines:** generated from program rules plus custom ones.
- **Therapy log** for FES-UA students, with monthly totals.
- **Program rules page:** every rule with its source and a **Verify** badge when it isn't confirmed yet.
- **Settings:** edit students, export receipts (CSV), full backup and restore (including photos), delete all data.
- **Private by design:** everything is stored on the device (IndexedDB). No server, no account, no analytics.

### Deadline reminders
- **iPhone/Android app:** Settings → Deadline reminders. Local notifications at 9:00 (1 week before, the day before and on the day by default), scheduled on the phone and rescheduled automatically when deadlines change. Tapping one opens Deadlines.
- **Web:** "Add deadlines to my calendar" downloads an `.ics` file with a reminder a week before each open deadline.

## Quick start
```bash
npm install
npm run dev          # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Static production build → `.output/public` |
| `npm run typecheck` | Strict TypeScript check |
| `npm test` | Unit tests (rules engine, money, CSV, translations) |
| `npm run test:e2e` | End-to-end + accessibility tests (Playwright + axe) against the build; uses system Chrome |
| `npm run check` | All of the above |
| `npm run ios` / `npm run android` | Build, sync into the native project and open Xcode / Android Studio |
| `node scripts/screenshots.mjs` | Regenerate App Store screenshots (build and serve first) |

## Project structure
```
data/programs/      Program rules as data (categories, deadlines, deposits, caps) with sources + verified flags
lib/                Pure logic: programs, schedule (deadlines/deposits), categorizer, status rules, budget, money, CSV, db, share
composables/        Vue glue: live Dexie queries, add/update students, backup/export, formatting
pages/              Screens (landing, onboarding, dashboard, receipts, status, deadlines, therapy, rules, settings, privacy, support)
components/         Forms and badges
i18n/locales/       en.json, es.json (a test fails if keys drift apart)
tests/unit|e2e/     Vitest and Playwright tests
ios/, android/      Capacitor native projects
docs/               Product spec, App Store guide, screenshots
```

## Updating program rules
Edit `data/programs/*.json`. Set `"verified": true` only after checking the official source, add the `source` URL, and update `lastVerified`. Run `npm test`; the data test checks every verified item has a source.

## Shipping
See **[docs/APP_STORE.md](docs/APP_STORE.md)**: what's done, the blockers only the owner can clear (Apple Developer account, a Mac with Xcode, support email, privacy URL), listing copy in EN/ES, review notes and risks.

The web build (`.output/public`) can also be hosted as-is on GitHub Pages, Netlify or AWS Amplify (single-page fallback to `200.html`).

## Deploying

| Where | How | Notes |
|---|---|---|
| Private preview link | `npm run build:hosted`, then publish `.output/public` | Relative paths and `#/` routes, so it works from any folder. Data stays in that browser. |
| GitHub Pages | Actions → "Deploy web version to GitHub Pages" → Run workflow | Manual only. Pages on a private repo needs a paid GitHub plan; on Free the repo must be public. Settings → Pages → Source: GitHub Actions. |
| Any static host (Netlify, Cloudflare Pages, Vercel) | `npm run build`, upload `.output/public` | Add a single-page fallback to `index.html`, or build with `HASH_ROUTER=1`. |
| iPhone / Android | `npm run cap:sync`, then `npm run ios` / `npm run android` | See `docs/APP_STORE.md`. |

Build settings: `NUXT_APP_BASE_URL` (default `/`) and `HASH_ROUTER=1`. Built files go in `static/`, not `_nuxt/`, because some hosts hide or reserve names starting with `_`.

CI (`.github/workflows/ci.yml`) runs `npm run check` (types, unit tests, build, end-to-end and accessibility tests) on every push to `main`.

## Later
- Deadline phone reminders (`@capacitor/local-notifications`, no server needed)
- Optional AI receipt reading through a small serverless function (e.g. AWS Lambda calling a vision AI model) so no API key ships in the app
- Optional sync between devices and parents (would add accounts, so revisit the privacy story)
- Portuguese, more states (Arizona, North Carolina, Alabama via ClassWallet)
- Subscriptions ($6/mo or $49/yr) once families confirm value

Decisions and trade-offs: [DECISIONS.md](DECISIONS.md) · Progress: [PROGRESS.md](PROGRESS.md) · Spec: [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md)
