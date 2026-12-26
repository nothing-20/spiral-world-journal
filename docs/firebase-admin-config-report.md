# Spiral World Journal — Firebase Admin SDK Configuration Report (Phase 6.2B)

**Date:** 2026-12-26  
**Project:** `spiral-world-journal-prod` (`blog.spiralworld.in`)

---

## 1. Configuration Status & Format Remediation

- **Environment File (`.env.local`):** Git-ignored via `.env*` in `.gitignore`, contains zero duplicate variable names, and exposes no `FIREBASE_ADMIN_*` variable with a `NEXT_PUBLIC_` prefix.
- **Formatting Fix Applied Safely:** Automated structure validation (without printing secret contents) detected two accidental JSON copy-paste formatting characters in `.env.local`:
  - `FIREBASE_ADMIN_CLIENT_EMAIL` had an unmatched trailing double quote (`"`).
  - `FIREBASE_ADMIN_PRIVATE_KEY` had a trailing comma after its closing quote (`",`), which prevented `@next/env` (`dotenv`) from unquoting the value and caused OpenSSL `ERR_OSSL_UNSUPPORTED` in `crypto.createPrivateKey()` / `firebase-admin`'s `cert()`.
  - Removed only the stray trailing quote/comma characters in `.env.local` (`emailFixed: true`, `keyFixed: true`); key contents were not altered or logged.

---

## 2. Environment Variable Presence Checks (All Secrets Redacted)

| Variable Name | Presence & Format Check |
| :--- | :--- |
| `FIREBASE_ADMIN_PROJECT_ID` | Present; matches `spiral-world-journal-prod` (`adminProjectIdMatchesProd: true`) |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | Present; valid `.gserviceaccount.com` address for `spiral-world-journal-prod`; no stray quotes |
| `FIREBASE_ADMIN_PRIVATE_KEY` | Present; valid PEM markers (`BEGIN PRIVATE KEY` / `END PRIVATE KEY`); `\n` escapes handled by `lib/firebase/admin.ts`; parses cleanly via `crypto.createPrivateKey()` (`pemValid: true`) |
| `NEXT_PUBLIC_FIREBASE_*` (6 keys) | Present (`clientConfigured: true`); matches `spiral-world-journal-prod` |

---

## 3. Admin SDK Initialization & Read-Only Connectivity Results

Verified via Node (loading `.env.local` with `@next/env` and transpiling `lib/firebase/admin.ts` and `lib/auth/admin.ts`, without writing or deleting production data):

- **`getFirebaseAdminStatus().configured`:** `true` (`missingKeys: []`)
- **Project ID mismatch guard:** Tested temporary mismatched `FIREBASE_ADMIN_PROJECT_ID` → blocked cleanly (`mismatchGuardBlocked: true`)
- **Named-app singleton reuse (`getFirebaseAdminApp()`):** Passed (`appName: 'spiral-world-journal-admin'`, `singletonReused: true`, `adminProjectIdMatches: true`, `adminStorageBucketMatches: true`)
- **Live read-only service checks against `spiral-world-journal-prod`:**
  - `getAdminAuth()` (`listUsers(1)`): **PASS** (`authCheckOk: true`, `0` Auth users currently registered)
  - `getAdminFirestore()` (`collection('articles').limit(1).get()`): **PASS** (`firestoreReadOk: true`, `0` documents currently present)
  - `getAdminStorage()` (`bucket().exists()`): **PASS** (`storageBucketExistsCheck: true`)

---

## 4. Security Architecture Verification

Inspected `lib/firebase/admin.ts`, `lib/auth/admin.ts`, `lib/firebase/collections.ts`, `lib/repositories/adminArticles.ts`, `firestore.rules`, `storage.rules`, `app/`, and `components/`:

- **Server-only isolation:** `lib/firebase/admin.ts`, `lib/auth/admin.ts`, `lib/firebase/mappers.ts`, and `lib/repositories/adminArticles.ts` all import `"server-only"`. Zero `firebase-admin` imports, `FIREBASE_ADMIN` references, or `requireAdminSession` calls exist in `app/` or `components/`.
- **Email verification enforced:** Required in `resolveAuthorizedAdmin()` (`decodedToken.email_verified === true`), `firestore.rules` (`isSignedIn()`), and `storage.rules` (`isSignedIn()`).
- **Active `adminUsers` authorization:** `resolveAuthorizedAdmin()` checks `adminUsers/{uid}` existence, `active === true`, matching normalized email, and role in `['editor', 'admin', 'super_admin']`. `firestore.rules` sets `allow write: if false` on `adminUsers/{uid}`.
- **HTTP-only session cookies:** `createAdminSessionFromIdToken()` issues `swj_admin_session` with `httpOnly: true`, `sameSite: 'lax'`, `secure: process.env.NODE_ENV === 'production'`, and a 5-day expiry.
- **Protected admin operations:** `getAdminArticleById()` and `createArticleWithSlugReservation()` in `lib/repositories/adminArticles.ts` both require `requireAdminSession()` prior to Firestore access.
- **No public registration or hardcoded admin credentials:** Zero occurrences of `createUserWithEmailAndPassword`, embedded private keys, or hardcoded service-account credentials exist in `app/`, `components/`, or `lib/`.

---

## 5. Lint, TypeScript & Production Build Results

Executed inside `spiral-world-journal/` with `.env.local` active:

- `npm run lint`: **PASS** (`0` errors)
- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm run build`: **PASS** (compiled in `1541ms`, generated `19/19` static routes)
  - *Observed build-time Firestore note:* Now that Admin SDK is active, `npm run build` queried live Firestore for `status == "published"` ordered by `publishedAt` desc (`getPublishedArticleSlugs` / `getPublishedArticles`), receiving `9 FAILED_PRECONDITION: The query requires an index` because `firestore.indexes.json` has not yet been deployed to `spiral-world-journal-prod`. Error handling in `lib/content/publicContent.ts` caught the missing-index error gracefully so the build completed cleanly.

---

## 6. Remaining Blockers Before Live Publishing

1. **Deploy `firestore.indexes.json`, `firestore.rules`, and `storage.rules` (next phase):** Required before live Firestore article queries (`status == "published"` + `orderBy("publishedAt", "desc")`) succeed without `FAILED_PRECONDITION`.
2. **Author & Admin Provisioning:** Create your first verified Firebase Auth admin user, add `adminUsers/{uid}`, and seed `authors/editorial-team` (`authorSchema` requires a `10–600` char `bio`).
3. **Media Asset Preparation:** Follow `docs/editorial/first-publication-asset-manifest.md` to convert SVG covers to WebP/PNG (`<= 5 MB`) and upload the NASA cover + diagram before seeding articles.
4. **Admin UI / Auth Routes:** Interactive login (`/admin`) and session API endpoints remain pending future dashboard implementation.
