# Spiral World Journal — Phase 6.8 Admin Authentication & Protected Dashboard Report

**Date:** 2026-12-26  
**Firebase Project:** `spiral-world-journal-prod`  
**Status:** Admin login (`/admin/login`), server-side session endpoints (`/api/admin/session`, `/api/admin/logout`), and protected dashboard (`/admin`) implemented and verified end-to-end.

---

## 1. Files Created & Modified

### Created
- `lib/auth/origin.ts` — Server-only CSRF / same-origin request validator (`isSameOriginAdminRequest()`).
- `app/api/admin/session/route.ts` — `GET` (session check) and `POST` (ID token verification, admin authorization check, 5-day HTTP-only session cookie minting).
- `app/api/admin/logout/route.ts` — `POST` (CSRF validation, `revokeAdminSession()`, HTTP-only session cookie clearance).
- `components/admin/AdminLoginForm.tsx` — Client sign-in form using Firebase Email/Password authentication (`signInWithEmailAndPassword()`), client-side verified-email pre-check, loading state, safe error mapping, and zero public signup or hardcoded credentials.
- `components/admin/AdminLogoutButton.tsx` — Client sign-out control calling `POST /api/admin/logout` and clearing Firebase Client Auth state.
- `app/admin/login/page.tsx` — `force-dynamic`, `noindex, nofollow` admin sign-in page redirecting authenticated admins to `/admin`.
- `app/admin/page.tsx` — `force-dynamic`, `noindex, nofollow` server-protected dashboard verifying `getVerifiedAdminSession()`, displaying administrator display name, email, role, Firestore workspace counts, logout control, and Phase 7 editorial navigation placeholders.
- `docs/firebase-phase-6-8-report.md` — This report.

### Modified
- `app/globals.css` — Appended responsive `.admin-*` styles using the existing `--ink`, `--muted`, `--blue`, `--paper`, `--soft`, `--line`, `--serif`, and `--sans` design tokens without modifying any existing public styling.

### Untouched Boundaries
- Existing `super_admin` user and `adminUsers/{uid}` record unchanged (`remainingAuthUsers: 1`, `remainingAdminUsersDocs: 1`).
- No articles published (`articles` collection remains `0` documents); approved manuscripts in `content/articles/ready-to-publish/` untouched.
- `firestore.rules`, `storage.rules`, `firestore.indexes.json`, public navigation (`SiteHeader`, `SiteFooter`), `spiralworld.in`, DNS, and Vercel settings untouched.

---

## 2. Authentication & Session Security Architecture

1. **Client Sign-In (`/admin/login`):**
   - `AdminLoginForm` validates non-empty email/password, disables inputs during loading, and calls `signInWithEmailAndPassword()`.
   - Clears password state immediately; rejects unverified accounts (`!credential.user.emailVerified`) and calls `signOut()` without posting to the session endpoint.
   - Sends fresh Firebase ID token (`getIdToken(true)`) to `POST /api/admin/session`.
2. **Server Session Creation (`POST /api/admin/session`):**
   - Validates request origin via `isSameOriginAdminRequest()` (`Sec-Fetch-Site` check + `Origin`/`Referer` match against request host / `SITE_URL`; rejects cross-origin or missing origin with `403`).
   - Validates JSON body (`zod` schema for `idToken`).
   - Calls `createAdminSessionFromIdToken()` in `lib/auth/admin.ts`: verifies token (`verifyIdToken(idToken, true)`), verifies `email_verified === true`, verifies `adminUsers/{uid}` exists, `active === true`, `storedEmail === email`, and `role` ∈ `['editor', 'admin', 'super_admin']`.
   - Sets HTTP-only cookie (`swj_admin_session`) with `HttpOnly`, `SameSite=Lax`, `Secure` in production (`NODE_ENV === "production"`), `Path=/`, and `Max-Age=432000` (5 days), with `Cache-Control: no-store, private`.
3. **Protected Route Enforcement (`/admin` & `GET /api/admin/session`):**
   - Both check `getVerifiedAdminSession()`, which verifies the session cookie (`verifySessionCookie(cookie, true)` checking revocation) and re-checks `resolveAuthorizedAdmin()` in Firestore.
   - Unauthenticated or invalid requests to `/admin` immediately receive `307` redirect to `/admin/login` before querying any protected Firestore counts.
4. **Logout (`POST /api/admin/logout`):**
   - Enforces same-origin validation, calls `revokeAdminSession(session.uid)` to invalidate Firebase refresh tokens, clears `swj_admin_session` (`Max-Age=0`), and clears client Auth state.

---

## 3. Verification & Test Results

### Lint, TypeCheck & Build (Executed After All Code Edits)
- `npm run lint`: **PASS** (`0` errors)
- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm run build`: **PASS** (`19/19` static routes + dynamic routes `/admin`, `/admin/login`, `/api/admin/session`, `/api/admin/logout` compiled cleanly)

### Live End-to-End Integration Suite (`next start` + `spiral-world-journal-prod`)
Executed against ephemeral test accounts (`swj-test-*`), with full cleanup verified afterwards (`remainingAuthUsers: 1`, `remainingAdminUsersDocs: 1`):

| Test Scenario | Observed Result |
| :--- | :--- |
| `/admin/login` page check (`noindex`, zero signup links) | **PASS** (`200`, `loginPageOk: true`) |
| Direct access to `/admin` without session | **PASS** (`307` → `/admin/login`) |
| `GET /api/admin/session` without cookie | **PASS** (`401`) |
| CSRF: `POST /api/admin/session` missing `Origin` / cross-origin `Evil` | **PASS** (`403` / `403`) |
| Incorrect password (`signInWithEmailAndPassword`) | **PASS** (`auth/invalid-credential`) |
| Unverified email ID token sent to `POST /api/admin/session` | **PASS** (`403` rejected) |
| Missing `adminUsers` document ID token sent to `POST /api/admin/session` | **PASS** (`403` rejected) |
| Inactive admin (`active: false`) ID token sent to `POST /api/admin/session` | **PASS** (`403` rejected) |
| Forged/invalid cookie on `/admin` and `/api/admin/session` | **PASS** (`307` → `/admin/login` / `401`) |
| Authorized verified active editor login (`POST /api/admin/session`) | **PASS** (`200`, `HttpOnly`, `SameSite=Lax`, `Secure`, `Max-Age=432000`) |
| Protected dashboard access (`GET /admin` with session) | **PASS** (`200`, displays display name, role, verified badge) |
| Authenticated redirect (`GET /admin/login` with session) | **PASS** (`307` → `/admin`) |
| Logout (`POST /api/admin/logout`) & subsequent cookie revocation check | **PASS** (`200`, `Max-Age=0`; previously valid cookie rejected with `307` / `401`) |

---

## 4. Remaining Limitations & Next Phase Scope

1. **Article Editor & Publishing UI:** `/admin` intentionally renders Phase 7 editorial navigation placeholders only; creating, editing, uploading media, and publishing articles via UI belong to Phase 7.
2. **Visual Desktop/Mobile Inspection:** Styles use responsive breakpoints (`900px` and `640px`) aligned with `app/globals.css`, while interactive browser screenshots in desktop/mobile viewports were not captured in this automated test run.
3. **Production Deployment:** Vercel production deployment (`blog.spiralworld.in`) still requires updating production environment variables cleanly when ready to launch.
