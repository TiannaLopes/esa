# Decisions log

Short record of choices made while building v1 (Dec 12, 2026), so nothing is a surprise later.

## 1. Local-first, no server, no accounts (changed from the original plan)
**Original plan:** Nuxt + Nitro API + SQLite + email/password auth.
**Built instead:** a static Nuxt single-page app that stores everything in the device's IndexedDB (via Dexie).

Why:
- **App Store:** no accounts means no account-deletion flow, no password resets, no login for the reviewer, and the privacy label is "Data Not Collected". Bundled files mean it works offline and never loads remote code.
- **Privacy:** families store children's names and scholarship spending. Keeping that on their own phone is the safest default and the easiest promise to keep.
- **Cost and upkeep:** nothing to host, patch or secure. $0/month.
- **Simplicity:** the owner asked not to over-engineer.

Trade-offs (accepted for v1):
- No sync between devices or between two parents. Use **Settings → Download a full backup / Restore** to move data.
- AI receipt reading needs a server (an API key can't safely live in an app), so v1 uses keyword matching. See "Later" in README.
- Clearing browser data (web version) deletes the data. The native app is safer; the backup button is the safety net.

## 2. Category suggestions use keywords from the program JSON
`lib/categorizer.ts` matches words from the vendor and description against each category's `keywords`. It shows the matched words and a confidence level, and never says "approved". Common never-eligible purchases (groceries, fuel, alcohol…) in `data/programs/_common.json` produce "likely not eligible". Parents can always override.

## 3. Program rules are data
All categories, deadlines, deposit schedules and caps live in `data/programs/*.json` with `source`, `verified` and `lastVerified`. Unverified items show a **Verify** badge in the app. Program-level notes (disclaimer, deposit notes) are English-only in the JSON for now.

## 4. Deadlines that already passed at setup are filed as "Done"
Example: the Aug 15, 2026 learning-plan target for 2026-27. Showing it as overdue in December would be noise. Parents can undo it on the Deadlines page.

## 5. Status rules
Draft → Ready → Submitted → Pending → Approved / Denied → Paid; Denied → Appealed **once** (Step Up allows one appeal, enforced in `lib/status.ts`). Texas TEFA adds "Paid in marketplace" because most TEFA spending goes through Odyssey's marketplace rather than reimbursement.

## 6. Money in integer cents everywhere
Parsed with `parseCents`, formatted only in the UI.

## 7. Downloads go through the share sheet in the native app
iOS WebViews can't download blob files, so `lib/share.ts` writes the file with `@capacitor/filesystem` and opens the system share sheet (Save to Files, AirDrop, email). In browsers it's a normal download.

## 8. No ESLint
To keep the setup small, quality checks are `nuxt typecheck` (strict TypeScript), Vitest unit tests and Playwright end-to-end tests with axe accessibility checks. Add ESLint later if more people contribute.

## 9. Things stubbed or left out of v1
- Phone notifications for deadlines (shown in-app only). Next step: `@capacitor/local-notifications`, which needs no server.
- AI receipt reading (needs a small backend; see README "Later").
- Portuguese translation.
- Payments/subscriptions (v1 is free in beta).
- GitHub repo creation: the connected GitHub integration can't create repos (HTTP 403). Owner creates the empty repo, then push.

## 10. In-app confirm dialog instead of `window.confirm`
`confirm()` is blocked in some WebViews and embedded viewers, can't be translated, and reads poorly with VoiceOver. We use a native `<dialog>` with `showModal()` (focus trap and Escape for free). Focus starts on Cancel so a stray Enter never deletes, and returns to the button that opened it.

## 11. Configurable base path and hash routes
One codebase deploys to the domain root (native apps, Netlify), a sub-folder (GitHub Pages), or an unknown folder (the private test link). Controlled by `NUXT_APP_BASE_URL` and `HASH_ROUTER` at build time; nothing changes at run time.

## 12. Warn when storage is blocked
Private browsing and some embedded viewers block IndexedDB. Instead of silently losing data, the layout shows an alert explaining that nothing will be saved.

## 13. Reminders: local notifications on native, calendar file on web
No push server, so no accounts, tokens or data leaving the phone. The full set of pending notifications is cancelled and rebuilt whenever deadlines or settings change (cheap, and it can never drift). Capped at 60 because iOS keeps at most 64 pending per app. Web browsers can't notify reliably while closed, so the web gets an `.ics` export instead of a half-working Notification API.
Android: `SCHEDULE_EXACT_ALARM` is removed from the merged manifest; Google Play limits it to alarm and calendar apps and morning reminders don't need minute precision.
