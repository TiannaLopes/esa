# Progress

## v0.1.0: first working version (Dec 12, 2026)
- [x] Planning: spec, program rule data (FL PEP, FL FES-UA, TX TEFA), agent rules, build prompt
- [x] Rules engine: deadlines, deposit schedules (quarterly and cumulative %), budget math, keyword categorizer, status transitions with one-appeal rule
- [x] Local-first data layer (IndexedDB via Dexie), backup/restore incl. photos, CSV export
- [x] Screens: landing, onboarding, dashboard, receipts (list/new/detail), portal copy helper, status board, deadlines, therapy log, program rules, settings, privacy, help
- [x] Full English + Spanish UI (test enforces matching keys and placeholders)
- [x] Accessibility: axe WCAG 2.1 AA checks on every screen, phone + desktop, EN + ES. All pass
- [x] Native shells: Capacitor iOS + Android, icons, permission strings, privacy manifest, encryption flag, share-sheet downloads
- [x] App Store screenshots (1290×2796, EN + ES) and listing copy
- [x] Tests: 24 unit, 12 end-to-end (6 flows × phone + desktop). Type check clean. Build clean.

## Not done yet (see DECISIONS.md and docs/APP_STORE.md)
- [ ] Owner blockers: Apple Developer account, Mac/Xcode build, support email, public privacy URL, bundle ID confirm
- [ ] Verify the `"verified": false` rules against 2026-27 handbooks
- [ ] Test on a real iPhone (camera, share sheet, VoiceOver)
- [ ] Phone notifications for deadlines
- [ ] AI receipt reading (needs a small backend)
- [ ] GitHub remote (integration can't create repos; owner creates `TiannaLopes/esa-copilot`, then `git push -u origin main`)

## Session 3 (push, deploy, accessibility)
- [x] Replaced every `window.confirm` with an accessible in-app dialog (EN/ES), with end-to-end test (focus on Cancel, Escape, focus return, axe while open)
- [x] Reflow test at 320px on 8 screens (WCAG 1.4.10)
- [x] iOS Dynamic Type: text follows the phone's Larger Text setting
- [x] Storage-blocked warning
- [x] Build works at any path; private test link published and checked in the real viewer
- [x] CI workflow (runs `npm run check`) and manual GitHub Pages workflow
- [x] Pushed to GitHub (`TiannaLopes/esa`); CI green

## Session 4 (deadline reminders)
- [x] Local notifications (iOS/Android) with presets, permission handling, denied-state message, tap → Deadlines
- [x] Auto-reschedule when deadlines change
- [x] Calendar (.ics) export for web users
- [x] Unit tests (planning, ids, iOS limit, .ics format) and an end-to-end calendar download test
- [ ] Try on a real phone: permission prompt, a reminder arriving, tapping it
