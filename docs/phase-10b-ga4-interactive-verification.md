# Phase 10B.6 / 10B.8 — GA4 Interactive Consent & Deduplication Verification Report

## 1. Test Environment & Scope

- **Application Under Test:** Local production Next.js server (`http://localhost:3097`) built from the updated codebase (`Next.js 15.5.31`).
- **Measurement ID:** `G-KS7N0G12L2` (`NEXT_PUBLIC_GA_MEASUREMENT_ID`)
- **Consent Storage Key:** `swj_analytics_consent`
- **Browser Instance:** User-provided dedicated testing Chrome profile (`Chrome/159.0.8154.113`) connected via Chrome DevTools Protocol at `http://localhost:9222`. Normal user Chrome profile was not used.
- **Initial Tooling Note:** The built-in `chrome_devtools` MCP browser subagent could not connect (`Could not find DevToolsActivePort for chrome at C:\Users\Geetha Krishna\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`, HTTP `404`), because its connection config targets the default Chrome profile rather than `http://localhost:9222`. Verification was executed directly over CDP (`ws://localhost:9222/devtools/browser/...`) in isolated fresh tabs on the user's dedicated testing Chrome instance.
- **Safeguards:** Zero commits, pushes, Vercel deployments, DNS changes, Firestore modifications, or article publications were performed.

---

## 2. Phase 10B.8 Root-Cause Investigation & Resolution

### Investigated Root Cause of the Initial Duplicate `page_view`
Inspecting `https://www.googletagmanager.com/gtag/js?id=G-KS7N0G12L2` and testing four initialization variants (`A`–`D`) against `http://localhost:3097/admin/login` proved why `gtag('config', 'G-KS7N0G12L2', { send_page_view: false })` alone did not suppress the automatic initial `page_view`:
1. In the `G-KS7N0G12L2` Google Tag container, `rules[0]` executes `__dest_ga` (`__module_processDestinationTag`) on event `gtm.init`, which runs when `gtag('js', new Date())` is processed — **before** `gtag('config', 'G-KS7N0G12L2', { send_page_view: false })` executes.
2. During `gtm.init`, `__module_processDestinationTag` ignores `gtag.config` arguments (`z === false`) and internally emits a `"gtag.config"` command for `G-KS7N0G12L2` (`internal.sendGtagEvent(y, "gtag.config", aM, aL)`), while setting `destinationConfigured_G-KS7N0G12L2 = true`.
3. `gtag.js`'s `iW` handler checks `Q(a.N, "send_page_view", true)` on that internal `"gtag.config"` call. Because `send_page_view` had not yet been written to global persistent `set` state prior to `gtag('js', new Date())`, `Q(...)` defaulted to `true` and fired an automatic initial `en=page_view` (`dp=null`, `_ee=null`, `dl="http://localhost/"`).
4. Confirmed via controlled A/B/C/D variants:
   - `A` (`gtag('config', ..., { send_page_view: false })` alone, no manual event): still emitted `1` automatic `page_view` (`dp=null`, `_ee=null`).
   - `B` & `C` (`config(..., { send_page_view: false })` + manual `page_view`): emitted `2` `page_view` hits.
   - `D` (`gtag('set', { send_page_view: false })` before `gtag('js', new Date())` + `gtag('config', ..., { send_page_view: false })` + manual `page_view`): emitted **exactly `1` `page_view`** (only the manual `<GaPageViewTracker>` hit with `dp`, `dl`, `dt`, and `_ee=1`).

### Implemented Fix
Updated [components/analytics/GoogleAnalytics.tsx](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/components/analytics/GoogleAnalytics.tsx) in `#swj-ga4-init` to call:
```js
gtag('set', {
  send_page_view: false
});
```
immediately after `gtag('consent', 'default', ...)` and before `gtag('js', new Date())`, while preserving `send_page_view: false` in `gtag('config', ...)`, initial + SPA manual `page_view` tracking in `<GaPageViewTracker>`, consent gating/withdrawal, DNT/GPC handling, and `/admin*`/`/api*` exclusions.

### Build Verification After Final Code Edit
- `npm run lint` (`eslint .`): **PASS** (exit code `0`).
- `npx tsc --noEmit`: **PASS** (exit code `0`).
- `npm run build` (`next build`): **PASS** (exit code `0`, `19/19` static routes + dynamic/API routes).

---

## 3. Summary of Interactive Results (Post-Fix Build)

| Scenario | Description | Result |
| --- | --- | --- |
| 1 | Fresh browser session (no stored consent) | **PASS** |
| 2A | Fresh consent + initial load + SPA navigations (`/` → `/about` → `/categories/technology` → `/privacy-policy` → `/`) | **PASS** (`1` `en=page_view` hit per page/navigation) |
| 2B | Previously granted consent + full reloads (`/` & `/about`) + SPA navigation (`/about` → `/`) | **PASS** (`1` `en=page_view` hit per reload and navigation) |
| 3 | Decline analytics | **PASS** |
| 4 | Consent withdrawal via preferences & cookie cleanup | **PASS** |
| 5 | Administrative & API route exclusion (`/admin`, `/admin/login`, `/api/admin/session`) | **PASS** |
| 6 | Browser privacy signals (`Do Not Track` & `Global Privacy Control`) | **PASS** (via CDP `navigator` overrides) |
| 7 | Responsive design (Desktop `1280x800` & Mobile `375x812`) | **PASS** |

---

## 4. Detailed Findings

### Scenario 1 — Fresh Browser Session (**PASS**)
- Cleared origin storage and cookies for `http://localhost:3097`; loaded `http://localhost:3097/` at `1280x800`.
- `swj_analytics_consent`: `null`; `aside.consent-banner`: visible (`true`).
- `script[src*="googletagmanager.com"]`: `0`; `typeof window.gtag`: `"undefined"`.
- `0` GA network requests; `0` console errors.

### Scenario 2A — Fresh Consent, Initial Load & SPA Navigation (**PASS**)
- Clicked **Accept analytics** (`.consent-accept-btn`): `swj_analytics_consent === "granted"`, banner closed (`false`), `_ga` & `_ga_KS7N0G12L2` cookies set.
- Decoded `https://www.google-analytics.com/g/collect` payloads (natural 6.5s settle per step):
  - **Initial `/` after Accept:** `1` `en=page_view` (`dp: "/"`, `dl: "http://localhost:3097/"`, `dt: "Spiral World Journal — Explore. Understand. Discover."`, `_ee: "1"`, `gcs: "G101"`, `npa: "1"`).
  - **`/about` (SPA, `sameDocSPA: true`):** `1` `en=page_view` (`dp: "/about"`, `dl: "http://localhost:3097/about"`, `_ee: "1"`).
  - **`/categories/technology` (SPA, `sameDocSPA: true`):** `1` `en=page_view` (`dp: "/categories/technology"`, `dl: "http://localhost:3097/categories/technology"`, `_ee: "1"`).
  - **`/privacy-policy` (SPA, `sameDocSPA: true`):** `1` `en=page_view` (`dp: "/privacy-policy"`, `dl: "http://localhost:3097/privacy-policy"`, `_ee: "1"`).
  - **`/` return via header link (SPA, `sameDocSPA: true`):** `1` `en=page_view` (`dp: "/"`, `dl: "http://localhost:3097/"`, `_ee: "1"`).
- `0` console errors.

### Scenario 2B — Previously Granted Consent: Full Reloads & SPA Navigation (**PASS**)
- **Full reload of `/`:** `1` `en=page_view` (`dp: "/"`, `dl: "http://localhost:3097/"`, `_ee: "1"`, `gcs: "G101"`, `npa: "1"`).
- **Full reload of `/about`:** `1` `en=page_view` (`dp: "/about"`, `dl: "http://localhost:3097/about"`, `_ee: "1"`, `gcs: "G101"`, `npa: "1"`).
- **SPA navigation `/about` → `/` (`sameDocSPA: true`):** `1` `en=page_view` (`dp: "/"`, `dl: "http://localhost:3097/"`, `_ee: "1"`, `gcs: "G101"`, `npa: "1"`).

### Scenario 3 — Decline Analytics (**PASS**)
- Clicked **Decline**: `swj_analytics_consent === "denied"`, banner closed, `0` GA scripts.
- Client navigation to `/about` and full reload of `/`: `0` GA requests, `0` console errors.

### Scenario 4 — Withdrawal Through Preferences (**PASS**)
- On `/privacy-policy`, accepted analytics (`_ga_KS7N0G12L2` and `_ga` cookies created).
- Clicked `.footer-pref-btn` (**Analytics preferences**): banner reopened (`bannerReopened: true`).
- Clicked **Decline**: `swj_analytics_consent === "denied"`, `window["ga-disable-G-KS7N0G12L2"] === true`, all GA cookies removed (`cookiesAfter: []`).
- Client-navigated to `/about`: `0` GA requests, `0` console errors.

### Scenario 5 — Administrative & API Exclusion (**PASS**)
- With `swj_analytics_consent === "granted"`, loaded `/admin/login` and `/admin` (redirected to `/admin/login`): no consent banner (`false`), no preference button (`false`), `0` GA scripts, `0` GA requests.
- `fetch('/api/admin/session')` returned HTTP `401`. `0` console errors.

### Scenario 6 — Browser Privacy Signals (`DNT` & `GPC`) (**PASS**)
- With `navigator.doNotTrack = "1"` and separately `navigator.globalPrivacyControl = true` injected via CDP `Page.addScriptToEvaluateOnNewDocument` on fresh unset tabs:
  - Both displayed `"Browser privacy preference detected — analytics remains off unless you opt in."` inside `aside.consent-banner`.
  - Both recorded `0` GA scripts and `0` GA network requests.

### Scenario 7 — Responsive Design (**PASS**)
- Inspected `/` (`1280x800` desktop and `375x812` mobile) and `/privacy-policy` (`375x812` mobile):
  - `desktopOverflow: false`, `mobileOverflow: false`, `mobilePrivacyOverflow: false`.
