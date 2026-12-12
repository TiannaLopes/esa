# ESA Copilot: Product Spec (v1)

> **As built (v0.1):** local-first. There are no accounts (MVP item 1 is "set up students" instead of sign-up) and data lives on the device; AI receipt reading is deferred to a later serverless add-on. See `DECISIONS.md`.

Working name: **ESA Copilot** (rename later; the name lives in `app.config.ts`).

## One-line pitch
A bilingual (English/Spanish) app that helps families using state education savings accounts (ESAs) keep every receipt, budget, deadline and reimbursement in one place — starting with Florida (Step Up For Students: PEP and FES-UA), then Texas (TEFA).

## Not affiliated
ESA Copilot is an independent tool. It is **not affiliated with** Step Up For Students, AAA Scholarship Foundation, the Florida Department of Education, the Texas Comptroller, Odyssey or ClassWallet. It is not legal, tax or financial advice. Program rules change every year; every rule shown in the app links to its source and shows the date it was last verified.

## The problem (from research, Dec 2026)
- Florida: ~60k PEP students and ~163k FES-UA students in 2026-27; FES-UA forecast to grow past 270k by 2029-30.
- Texas: TEFA launched for 2026-27 (~$10k per child, ~100k students), managed through Odyssey.
- Parents track receipts in spreadsheets, screenshots and folders, guess at categories, miss deadlines (learning plan, test scores, renewal), and lose track of which reimbursements are submitted, pending, denied or paid. Support lines bounce families between Step Up and the bank.

## Who it's for
1. **Homeschool PEP parent (FL)** — 1–4 kids, buys curriculum, classes, supplies, online courses; submits reimbursements in Step Up's EMA portal.
2. **FES-UA parent (FL)** — child with a disability; therapy sessions, assistive tech, tutoring; larger budgets, more categories, therapy logs.
3. **TEFA parent (TX)** — new to ESAs in 2026-27; spends through Odyssey; needs to understand what's allowed and the deposit schedule.
4. Spanish-speaking families in all three groups (South Florida and Texas).

## MVP (v1) — what must work
1. **Account & family setup** — sign up with email/password; add students (first name, grade, county/district, program, school year, award amount).
2. **Program rules engine** — loads program rules from `data/programs/*.json` (categories, deadlines, deposit schedule, caps). Rules are data, never hard-coded in components.
3. **Receipts**
   - Upload photo/PDF or enter manually (vendor, date, total, items, student, notes).
   - Optional AI extraction + category suggestion (through an AI vision API when a key is configured); otherwise a keyword-based categorizer from the program JSON. Always show *why* a category was suggested and a confidence level, and let the parent override.
   - Eligibility hint: "likely eligible / check the purchasing guide / likely not eligible" with the source link. Never say "approved".
4. **Reimbursement tracker** — status pipeline per receipt: Draft → Ready to submit → Submitted → Pending → Approved / Denied → Paid; Denied can move to Appealed (once, per Step Up rules). Track submitted date, portal reference number, amount requested, amount paid.
5. **"Portal copy helper"** — for each receipt, show exactly what to type into the portal (category, vendor, amount, date, description) with copy buttons; export a batch as CSV + ZIP of receipt files.
6. **Budget dashboard** — per student: award, deposits received/expected (from the deposit schedule), spent, pending, remaining; by category; warning when near caps (e.g. FL $24,000 account balance cap).
7. **Deadlines** — auto-generated from program rules (e.g. PEP application window, test-score deadline, Student Learning Plan, renewal) plus custom deadlines; upcoming list on the dashboard; email reminders are stubbed (logged) in v1.
8. **FES-UA therapy log** — date, provider, service, minutes, cost, linked receipt.
9. **Bilingual UI** — English and Spanish for all UI strings (program names stay official).
10. **Privacy** — minimal child data (first name, grade, county, program only — no SSN, no DOB, no diagnosis). Per-family authorization on every API route.

## Out of scope for v1
Payments/subscriptions, scraping or logging into EMA/Odyssey/ClassWallet, native mobile apps, real email/SMS sending, provider marketplace, ads, multi-state beyond FL + TX, deployment (document an AWS path only).

## Later (v2+)
Stripe subscriptions ($6/mo or $49/yr; multi-child/FES-UA tier), real reminders (SES/SMS), Portuguese, provider directory, AWS deployment (Amplify + RDS + S3 + Cognito), Arizona/NC/Alabama (ClassWallet states), sponsored curriculum listings.

## Data model (initial)
- `users` (id, email, password_hash, locale, created_at)
- `families` (id, owner_user_id, name)
- `students` (id, family_id, first_name, grade, county, program_id, school_year, award_amount_cents)
- `receipts` (id, family_id, student_id, vendor, purchase_date, total_cents, category_id, category_source[ai|rules|manual], category_confidence, eligibility_hint, notes, file_path, created_at)
- `receipt_items` (id, receipt_id, description, amount_cents)
- `reimbursements` (id, receipt_id, status, submitted_at, portal_ref, requested_cents, paid_cents, paid_at, denial_reason, appealed_at)
- `deposits` (id, student_id, expected_date, expected_cents, received_cents, received_at)
- `deadlines` (id, family_id, student_id nullable, title, due_date, source[rule|custom], rule_key, done_at)
- `therapy_sessions` (id, student_id, date, provider, service, minutes, cost_cents, receipt_id nullable)
- Money is always stored as integer cents.

## Screens
Landing (EN/ES, disclaimer) · Sign up / Log in · Onboarding wizard (add students + program) · Dashboard · Receipts list + filters · Receipt detail/edit (with portal copy helper) · Upload/new receipt · Reimbursements board (kanban by status) · Deadlines · Therapy log (FES-UA only) · Program rules page (with sources + last verified) · Settings (language, export all data, delete account).

## Design
Calm, trustworthy, mobile-first (parents use phones). Large tap targets, plain language, status colors with text labels (not color-only), WCAG AA contrast.
