# Getting ESA Copilot into the App Store (and Google Play)

## Where things stand (Dec 12, 2026)
Done in this repo:
- [x] Native iOS and Android projects (`ios/`, `android/`) via Capacitor 9, app bundled offline (no remote code)
- [x] App icon (1024×1024) and Android launcher icons
- [x] Camera and photo-library permission text (`ios/App/App/Info.plist`)
- [x] `ITSAppUsesNonExemptEncryption = false` (no export-compliance questions on each upload)
- [x] English + Spanish declared (`CFBundleLocalizations`)
- [x] Privacy manifest `ios/App/App/PrivacyInfo.xcprivacy` (no tracking, no data collected)
- [x] In-app Privacy Policy (`/privacy`) and Help/Support (`/support`) pages, EN/ES
- [x] No accounts or login → reviewers can use it immediately; no account-deletion flow required. "Delete all data" is in Settings anyway
- [x] Backups/exports use the native share sheet (works inside the iOS app)
- [x] Accessibility: automated WCAG 2.1 AA checks (axe) pass on every screen, EN and ES, phone and desktop sizes; labels on all inputs; 44px tap targets; text labels on all status colors; focus moves to main content on navigation; reduced-motion respected
- [x] App Store screenshots, 1290×2796 (6.7"/6.9" iPhone), EN + ES: `docs/app-store/screenshots/`

## Blockers only you can clear
| # | What | Why | Time / cost |
|---|---|---|---|
| 1 | **Apple Developer Program** membership | Required to upload. Enroll as an individual now, or as your LLC (needs a free D-U-N-S number, takes 1–2 weeks) | $99/year |
| 2 | **A Mac with Xcode** (16+) | iOS apps can only be built and uploaded from Xcode. Any Apple-silicon Mac works; or a cloud Mac (e.g. MacinCloud) | — |
| 3 | **Support email** | Replace `support@example.com` in `app.config.ts`, and use it in App Store Connect | 5 min |
| 4 | **Public privacy policy URL** | App Store Connect needs a URL. Easiest: host the web build (GitHub Pages / Netlify / Amplify) and use `https://<your-site>/privacy` | 15 min |
| 5 | **Bundle ID** | Confirm `com.tiannalopes.esacopilot` in `capacitor.config.ts` (or change it before the first upload; it's permanent after) | 2 min |
| 6 | **Verify program rules** | Items marked `"verified": false` in `data/programs/*.json` should be checked against the 2026-27 handbooks/purchasing guides | 1–2 hrs |
| 7 | **Name check** | Search App Store + USPTO for "ESA Copilot" before you commit to the name | 10 min |
| 8 | **Google Play** (optional) | $25 one-time developer account; Android Studio on any computer | $25 |

## Build and upload (on the Mac)
```bash
git clone <your repo> && cd esa-copilot
npm install
npm run ios            # builds the web app, syncs it into ios/, opens Xcode
```
In Xcode:
1. Select the **App** target → Signing & Capabilities → choose your Team (Apple Developer account).
2. Add the privacy manifest to the target: drag `ios/App/App/PrivacyInfo.xcprivacy` into the App group in the left sidebar, check "App" under *Add to targets*. (One-time.)
3. Set Version `0.1.0`, Build `1` (General tab).
4. Run on a real iPhone once: take a receipt photo, export a backup (share sheet should open), switch to Spanish, turn on VoiceOver and swipe through a screen.
5. Product → Archive → Distribute App → App Store Connect → Upload.
6. In App Store Connect, add the build to **TestFlight** first; test with 2–3 real families before submitting for review.

After any code change: `npm run cap:sync` then rebuild in Xcode.

## App Store Connect answers
- **Category:** Education (secondary: Finance)
- **Age rating:** 4+ (no objectionable content). Audience is parents, so do **not** enroll in the Kids category.
- **Price:** Free
- **App Privacy → Data collection:** "No, we do not collect data from this app." (True: all data stays on the device; no analytics or third-party SDKs that collect data.)
- **Sign-in required for review:** No
- **Content rights:** No third-party content. The app names Step Up For Students, Odyssey, etc. only to explain what it works with, with a clear "not affiliated" disclaimer; it uses no logos.

### Review notes (paste into "Notes for review")
> ESA Copilot helps parents organize receipts and deadlines for state education savings account scholarships (Florida PEP / FES-UA, Texas TEFA). No account is needed: tap "Get started", check the box, add a student (any first name, e.g. "Ana", Florida PEP, award 8000), then add a receipt. All data is stored only on the device. The app is not affiliated with any scholarship organization; it links to the official portals, and it never submits anything on the user's behalf.

### Listing copy: English
- **Name:** ESA Copilot
- **Subtitle (30):** Scholarship receipts, sorted
- **Promotional text:** Keep every scholarship receipt, deadline and dollar in one place. In English and Spanish.
- **Keywords (100):** PEP,FES-UA,Step Up,ESA,scholarship,homeschool,receipts,reimbursement,TEFA,budget,Florida,Texas
- **Description:**
  ESA Copilot helps families using education savings account scholarships keep track of every receipt, budget, deadline and reimbursement, in English and Spanish.

  • Snap a receipt and get a suggested spending category, with the reason
  • See exactly what to type into your scholarship portal, with copy buttons
  • Track each request from submitted to paid, including appeals
  • See your award, deposits, spending and what's left for each child
  • Deadlines for learning plans, test scores and renewals, from your program's rules
  • Therapy session log for Unique Abilities (FES-UA) students
  • Private by design: no account, and your information stays on your phone
  • Back up and move your data anytime

  Supports Florida PEP and FES-UA (Step Up For Students / AAA) and Texas TEFA.

  ESA Copilot is independent and not affiliated with Step Up For Students, AAA Scholarship Foundation, the Florida Department of Education, the Texas Comptroller, Odyssey or ClassWallet. It is not legal, tax or financial advice. Always check your program's official handbook.

### Listing copy: Spanish (add a Spanish (US/Mexico) localization)
- **Subtítulo:** Recibos de beca, ordenados
- **Texto promocional:** Todos los recibos, fechas límite y dólares de su beca en un solo lugar. En inglés y español.
- **Palabras clave:** PEP,FES-UA,Step Up,ESA,beca,educación en casa,recibos,reembolso,TEFA,presupuesto,Florida,Texas
- **Descripción:**
  ESA Copilot ayuda a las familias con becas de cuentas de ahorro educativo a organizar cada recibo, presupuesto, fecha límite y reembolso, en inglés y español.

  • Fotografíe un recibo y reciba una categoría sugerida, con la razón
  • Vea exactamente qué escribir en el portal de su beca, con botones para copiar
  • Siga cada solicitud desde enviada hasta pagada, incluidas las apelaciones
  • Vea la beca, los depósitos, lo gastado y lo disponible de cada hijo
  • Fechas límite de planes de aprendizaje, pruebas y renovaciones según las reglas de su programa
  • Registro de terapias para estudiantes de Habilidades Únicas (FES-UA)
  • Privada: sin cuenta, y su información se queda en su teléfono
  • Haga copias de seguridad y pase sus datos cuando quiera

  Compatible con PEP y FES-UA de Florida (Step Up For Students / AAA) y TEFA de Texas.

  ESA Copilot es independiente y no está afiliada con Step Up For Students, AAA Scholarship Foundation, el Departamento de Educación de Florida, el Contralor de Texas, Odyssey ni ClassWallet. No es asesoría legal, fiscal ni financiera.

## Review risks and how the app addresses them
| Apple guideline | Risk | Mitigation |
|---|---|---|
| 4.2 Minimum functionality ("just a website") | Capacitor apps get rejected if they feel like a wrapped site | Works fully offline, uses the camera, native share sheet, on-device storage; no browser chrome or external login |
| 5.1.1 Privacy | Missing policy or unclear data use | In-app policy, "Data Not Collected", privacy manifest, permission strings explain why |
| 5.1.1(v) Account deletion | Required if accounts exist | No accounts; "Delete all data" in Settings |
| 2.3 Accurate metadata | Implying an official affiliation | Disclaimer in app, onboarding checkbox and description; no logos |
| 1.4 / financial | Looks like financial advice | Hints say "likely eligible / check the guide", never "approved"; disclaimer |

## Before a 1.0 release (nice to have)
- Deadline phone reminders with `@capacitor/local-notifications` (no server needed)
- A real support inbox and simple landing page
- 3–5 beta families via TestFlight, especially a Spanish-speaking family and a VoiceOver user

## Accessibility evidence (for review notes and the App Store accessibility labels)
- Automated WCAG 2.1 AA scan (axe) on every screen, EN and ES, phone and desktop: 0 violations.
- Keyboard and screen-reader: skip link, labelled controls, focus moves to the page heading on navigation, live region for messages, modal dialog with focus trap.
- Reflow at 320px (400% zoom): no sideways scrolling.
- Larger Text: in the iOS app, text follows the system Dynamic Type size.
- Still to check by hand on a real iPhone: VoiceOver walkthrough of add receipt → submit, and the largest accessibility text size.

## Deadline reminders (helps with guideline 4.2, minimum functionality)
- Native-only features now: camera receipts, share sheet export, and local deadline notifications. Mention all three in the review notes.
- Review notes line: "Turn on Settings → Deadline reminders to see local notifications scheduled for program deadlines. Notifications are scheduled on-device; no server or account."
- App Privacy answers don't change: notifications are local, nothing is collected.
- Android: targets Android 13+ notification permission (asked only when the parent turns reminders on). Exact-alarm permission is removed, so no Play Console declaration is needed.
- Manual check before submitting: turn reminders on, set the phone date forward (or add a custom deadline for tomorrow), confirm a notification arrives at 9:00 and opens Deadlines.
