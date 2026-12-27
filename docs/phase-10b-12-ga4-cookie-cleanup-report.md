# Phase 10B.12 — GA4 Parent-Domain Cookie Cleanup Report

## 1. Root Cause Identified

Inspecting Chrome cookies on `https://blog.spiralworld.in/` after clicking **Accept analytics** confirmed that `gtag.js` (`G-KS7N0G12L2`) writes measurement cookies at the apex registrable domain:
- `_ga`: `domain=.spiralworld.in`, `path=/`, `secure=false`, `httpOnly=false`
- `_ga_KS7N0G12L2`: `domain=.spiralworld.in`, `path=/`, `secure=false`, `httpOnly=false`

Previously, `clearGaCookies()` in [components/analytics/GoogleAnalytics.tsx](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/components/analytics/GoogleAnalytics.tsx) only cleared host-only cookies and `domain=.${window.location.hostname}` (`.blog.spiralworld.in`), leaving `.spiralworld.in` cookies present after consent withdrawal, and used a broad `startsWith("_ga_")` prefix match.

---

## 2. Exact Changes Made

1. **[lib/analytics/ga4.ts](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/lib/analytics/ga4.ts)**
   - Added `getGaMeasurementCookieNames(measurementId: string): string[]` returning `["_ga", "_ga_KS7N0G12L2"]` for `G-KS7N0G12L2` (derived from `measurementId.replace(/^G-/, "")`), scoping deletion strictly to this measurement setup.
   - Added `getGaCookieDomains(hostname: string): Array<string | undefined>` returning:
     - `[undefined]` (host-only) for `localhost`, IPv4, IPv6, or single-label hostnames.
     - `[undefined, ".blog.spiralworld.in", ".spiralworld.in"]` for `blog.spiralworld.in` (host-only + all multi-label suffixes down to eTLD+1).

2. **[components/analytics/GoogleAnalytics.tsx](file:///c:/Users/Geetha%20Krishna/OneDrive/Desktop/Sree/spiral-world-journal-starter/spiral-world-journal/components/analytics/GoogleAnalytics.tsx)**
   - Updated `clearGaCookies(measurementId: string)` to match only `getGaMeasurementCookieNames(measurementId)` and expire matched cookies across every `getGaCookieDomains(window.location.hostname)` variant using `Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; path=/${domainPart}; SameSite=Lax`.
   - Captured `const activeMeasurementId = measurementId;` after the null guard and updated `handleDecline()` to call `clearGaCookies(activeMeasurementId)`.
   - Preserved `swj_admin_session`, Firebase/authentication cookies, unrelated `_ga_<OTHER>` cookies, `ga-disable-G-KS7N0G12L2`, Consent Mode `update`, DNT/GPC handling, and `/admin*`/`/api*` exclusions.

---

## 3. Verification Results

1. **Helper Unit Check (Node `--experimental-strip-types`):**
   - `getGaMeasurementCookieNames("G-KS7N0G12L2")` → `["_ga", "_ga_KS7N0G12L2"]`
   - `getGaCookieDomains("blog.spiralworld.in")` → `[undefined, ".blog.spiralworld.in", ".spiralworld.in"]`
   - `getGaCookieDomains("localhost")` → `[undefined]`
   - `getGaCookieDomains("127.0.0.1")` → `[undefined]`

2. **Lint, TypeScript & Production Build:**
   - `npm run lint` (`eslint .`): **PASS** (exit code `0`)
   - `npx tsc --noEmit`: **PASS** (exit code `0`)
   - `npm run build` (`next build`): **PASS** (exit code `0`, `19/19` static routes + dynamic/API routes)

3. **Local Production Build UI Withdrawal Test (`http://localhost:3097/privacy-policy` via Chrome `http://localhost:9222`):**
   - Accepted analytics, set unrelated cookies `swj_app_test` and `_ga_OTHERSTREAM`, reopened banner via `.footer-pref-btn`, and clicked **Decline**:
     - Before withdrawal: `["_ga_OTHERSTREAM", "_ga", "_ga_KS7N0G12L2", "swj_app_test"]`
     - After withdrawal: `["_ga_OTHERSTREAM", "swj_app_test"]` (`_ga` and `_ga_KS7N0G12L2` deleted; unrelated cookies preserved)
     - `swj_analytics_consent`: `"denied"`
     - `window["ga-disable-G-KS7N0G12L2"]`: `true`
     - Subsequent client-side navigation to `/about`: `0` GA network requests.

4. **Production Domain `.spiralworld.in` Cookie Deletion Check (`https://blog.spiralworld.in/` via Chrome `http://localhost:9222`):**
   - Accepted analytics on `https://blog.spiralworld.in/`, confirmed `_ga` and `_ga_KS7N0G12L2` created on `domain: .spiralworld.in`, and set `swj_app_test` on `.spiralworld.in`.
   - Executed the updated cookie-deletion statements (`undefined`, `.blog.spiralworld.in`, `.spiralworld.in`) against the live HTTPS origin:
     - `beforeProd`: `_ga` (`.spiralworld.in`), `_ga_KS7N0G12L2` (`.spiralworld.in`), `swj_app_test` (`.spiralworld.in`)
     - `afterProd`: `swj_app_test` (`.spiralworld.in`) only (`_ga` and `_ga_KS7N0G12L2` absent).
   - **Note:** Because no commit, push, or Vercel deployment was performed in this phase, the live bundle served at `https://blog.spiralworld.in` will reflect this UI withdrawal fix after committing, pushing, and deploying to Vercel.
