# Contributing: working rules for this repo

## What this is
ESA Copilot: a bilingual (EN/ES) app that helps families track education savings account (ESA) receipts, budgets, deadlines and reimbursements. Florida (PEP, FES-UA) and Texas (TEFA). Spec: `docs/PRODUCT_SPEC.md`. Rules data: `data/programs/*.json`. Why things are the way they are: `DECISIONS.md`.

## Stack (local-first; see DECISIONS.md #1)
- Nuxt 3 SPA (`ssr: false`, `nuxt generate`) + Vue 3 + TypeScript strict + Tailwind
- `@nuxtjs/i18n` with `i18n/locales/en.json` and `es.json`. No hard-coded UI strings
- Dexie (IndexedDB) for all data (`lib/db.ts`); no server, no accounts
- Capacitor 9 for iOS/Android (`ios/`, `android/`); file saving via `lib/share.ts`
- Vitest (unit) + Playwright with `@axe-core/playwright` (e2e + accessibility), system Chrome

## Non-negotiables
- Money is integer cents everywhere. Format only in the UI.
- Program rules come from `data/programs/*.json` via `lib/programs.ts`. Never hard-code a category, deadline or amount in a component.
- Rules shown to users display their source; unverified ones show the **Verify** badge.
- Never tell a user a purchase is "approved". Use "likely eligible", "check the purchasing guide", "likely not eligible".
- Keep the not-affiliated disclaimer in the footer and onboarding.
- Minimal child data: first name, grade, county, program. No SSN, DOB, diagnosis.
- Accessibility: label every input, never rely on color alone, keep 44px tap targets, keep the axe e2e test passing.
- Every new UI string goes in both locale files (the i18n test enforces it).

## Workflow
- `npm run check` (typecheck, unit, build, e2e) must pass before committing.
- Put business logic in `lib/` with unit tests; keep pages thin.
- Log decisions in `DECISIONS.md`, progress in `PROGRESS.md`.
