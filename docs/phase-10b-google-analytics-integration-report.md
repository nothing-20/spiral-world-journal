# Phase 10B.5 — Google Analytics 4 Integration Report

## 1. Objective & Scope

Integrated consent-gated Google Analytics 4 (GA4) into the public **Spiral World Journal** Next.js 15 App Router website (`https://blog.spiralworld.in`) using Measurement ID `G-KS7N0G12L2` configured via `NEXT_PUBLIC_GA_MEASUREMENT_ID`.

Strict scope safeguards respected:
- Zero articles published (`3` articles remain `draft` in Firestore project `spiral-world-journal-prod`).
- Zero changes to Firestore data, security rules, or indexes.
- Zero changes to GoDaddy DNS or `spiralworld.in`.
- Zero unnecessary npm dependencies installed (`next/script` and Next.js navigation hooks used directly).
- Zero commits, pushes, or Vercel deployments performed.

---

## 2. Measurement ID & Environment Configuration

- Verified Measurement ID against prompt input: `G-KS7N0G12L2` (matches `^G-[A-Z0-9]{6,16}$`).
- Updated [`.env.example`](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/.env.example) with placeholder:
  ```env
  NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
  ```
- Added `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-KS7N0G12L2` to local gitignored `.env.local` without exposing or duplicating any existing environment variables.
- Confirmed `.gitignore` excludes `.env.local` (`.gitignore:13:.env* -> .env.local`), and `git status --short` confirms `.env.local` is untracked and ignored.

---

## 3. Implementation Details

### 3.1 Analytics Configuration & Path Utilities
Created [lib/analytics/ga4.ts](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/lib/analytics/ga4.ts):
- `getGaMeasurementId()`: reads `process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()` and validates against `^G-[A-Z0-9]{6,16}$`, returning `null` when unset or malformed.
- `isTrackablePublicPath(pathname)`: returns `false` for null/empty paths, `/admin`, `/admin/*`, `/api`, and `/api/*`, and `true` for public routes.
- Consent storage and cross-component events:
  - `ANALYTICS_CONSENT_STORAGE_KEY = "swj_analytics_consent"`
  - `ANALYTICS_CONSENT_EVENT = "swj-analytics-consent-change"`
  - `ANALYTICS_PREFERENCES_EVENT = "swj-analytics-preferences-open"`
  - Helpers: `readStoredConsent()`, `writeStoredConsent()`, `clearStoredConsent()`, and `openAnalyticsPreferences()`.

### 3.2 Consent-Gated GA4 Loader & Deduplicated Page-View Tracker
Created [components/analytics/GoogleAnalytics.tsx](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/components/analytics/GoogleAnalytics.tsx):
- **Admin & API exclusion:** Returns `null` immediately when `!measurementId || !isTrackablePublicPath(pathname)`. Neither the GA4 `<Script>` tags nor the consent banner render on `/admin`, `/admin/login`, `/admin/*`, or `/api/*`.
- **Explicit opt-in consent:** Uses `useSyncExternalStore` (with `"loading"` server snapshot to avoid SSR hydration mismatches). Before the reader clicks **Accept analytics**, `consent` is `"unset"` (or `"denied"`), so `shouldLoadGaScripts` is `false` and `https://www.googletagmanager.com/gtag/js` is **never requested or injected**.
- **Privacy & Consent Mode defaults:** When consent is granted:
  - Sets `ad_storage: 'denied'`, `ad_user_data: 'denied'`, and `ad_personalization: 'denied'`.
  - Sets `analytics_storage: 'granted'`.
  - Configures `gtag('config', measurementId, { send_page_view: false, anonymize_ip: true })`.
- **Browser privacy signals:** Detects `navigator.doNotTrack === "1"` or `navigator.globalPrivacyControl === true` via `hasBrowserOptOutSignal()` and displays a clear notice in the consent banner while keeping analytics off unless the reader explicitly opts in.
- **Consent withdrawal & cleanup:** Clicking **Decline** sets `window["ga-disable-<measurementId>"] = true`, stores `"denied"` in `localStorage`, updates Consent Mode to `analytics_storage: "denied"`, clears `lastTrackedUrlRef`, and removes existing `_ga` / `_ga_*` cookies (`clearGaCookies()`).
- **Single-fire `page_view` tracking:** `<GaPageViewTracker>` (wrapped in `<Suspense fallback={null}>`) disables automatic initial page-view (`send_page_view: false`) and manually dispatches `gtag("event", "page_view", ...)` only when `consent === "granted"`, `isTrackablePublicPath(pathname)` is `true`, `window.gtag` is ready, and `lastTrackedUrlRef.current !== fullPath` (`pathname` + optional `searchParams`). This handles App Router client-side navigation while preventing duplicate `page_view` events.

### 3.3 Preferences Control, Layout, Footer, Privacy Policy & Styling
- Created [components/analytics/AnalyticsPreferencesButton.tsx](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/components/analytics/AnalyticsPreferencesButton.tsx): client button dispatching `openAnalyticsPreferences()`; returns `null` when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is unset or on non-trackable paths (`/admin*`, `/api*`).
- Updated [app/layout.tsx](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/app/layout.tsx): rendered `<GoogleAnalytics />` inside `<body>`.
- Updated [components/SiteFooter.tsx](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/components/SiteFooter.tsx): added `<AnalyticsPreferencesButton />` in `.footer-bottom-right` alongside `"Made for curious minds."`.
- Updated [app/privacy-policy/page.tsx](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/app/privacy-policy/page.tsx): updated privacy disclosures to accurately describe optional, opt-in GA4 on public pages only, disabled advertising/personalization signals, `swj_analytics_consent` localStorage usage, admin/API exclusion, and consent withdrawal via `<AnalyticsPreferencesButton />`.
- Updated [app/globals.css](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/app/globals.css): added editorial styles for `.consent-banner`, `.consent-copy`, `.consent-actions`, `.consent-decline-btn`, `.consent-accept-btn`, `.footer-bottom-right`, `.footer-pref-btn`, and `.inline-pref-btn`.

---

## 4. Verification Results

All checks ran locally after the final code edit:

1. **Lint (`npm run lint` / `eslint .`):** Passed (`0` errors, exit code `0`).
2. **TypeScript (`npx tsc --noEmit`):** Passed (`0` errors, exit code `0`).
3. **Production build (`npm run build` / `next build` on Next.js 15.5.31):** Passed (`10.5s` compile, `19/19` static routes + dynamic/API routes, exit code `0`).
4. **Helper & client bundle security validation:**
   - `getGaMeasurementId()` returned `"G-KS7N0G12L2"` for valid ID and `null` for invalid (`"invalid-id"`) or empty (`""`) values.
   - `isTrackablePublicPath()` returned `true` for `/`, `/about`, `/privacy-policy`, `/articles/foo`, and `false` for `/admin`, `/admin/login`, `/admin/articles`, `/api/admin/session`, `/api/health`.
   - Scanned all `51` JS files under `.next/static/chunks/`: `G-KS7N0G12L2` appeared in `2` client chunks; `0` occurrences of `FIREBASE_ADMIN_`, `BEGIN PRIVATE KEY`, or `firebase-adminsdk` were found in client bundles.
5. **Local production server (`next start -p 3096`) HTML & endpoint check:**
   - Public routes returned HTTP `200` with zero pre-injected `googletagmanager.com` script prior to user consent: `/`, `/about`, `/privacy-policy`, `/search`, `/categories/technology`.
   - Admin routes remained protected and free of GA markup: `/admin/login` (`200`, `hasGtm=False`, `hasGaIdInHtml=False`), `/admin` (`307`), `/api/admin/session` (`401`), `/api/admin/articles` (`401`).
6. **Firebase non-interference verification:**
   - Read-only Firestore check against `spiral-world-journal-prod` confirmed `3` articles total, `{"draft":3}`, `0` published.
7. **Browser interactive verification status:**
   - Interactive live-browser clicking of **Accept analytics** / **Decline**, client-side route navigation `page_view` network inspection, and responsive mobile layout visual inspection of the consent banner were **not executed** in this turn because runtime checks were performed via Node/PowerShell HTTP verification rather than browser automation.

---

## 5. Production Deployment Next Steps (Pending User Approval)

1. In **Vercel** (project `spiralworldjournal` only — do **not** modify `spiralworld.in`), add environment variable for Production (and Preview if desired):
   - Name: `NEXT_PUBLIC_GA_MEASUREMENT_ID`
   - Value: `G-KS7N0G12L2`
2. Review `git status` and commit/push the GA4 code & documentation changes to `nothing-20/spiral-world-journal` (`main`), triggering a Vercel production build (required because `NEXT_PUBLIC_*` environment variables are inlined at build time).
3. Verify on `https://blog.spiralworld.in`:
   - Before clicking **Accept analytics**, confirm zero `googletagmanager.com` requests occur in DevTools Network.
   - After accepting, confirm one `page_view` fires per route visit/client navigation in GA4 Realtime/DebugView, and confirm `/admin/login` and `/admin` emit zero GA4 requests.
