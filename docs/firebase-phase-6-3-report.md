# Spiral World Journal — Firebase Phase 6.3 Deployment Report

**Date:** 2026-12-26  
**Project ID:** `spiral-world-journal-prod`  
**Firebase CLI Version:** `15.24.0`  
**Deployment Scope:** Firestore Security Rules (`firestore.rules`), Firestore Indexes (`firestore.indexes.json`), and Storage Security Rules (`storage.rules`) only. Firebase Hosting was intentionally excluded.

---

## 1. Deployment Configuration Created

Neither `.firebaserc` nor `firebase.json` existed prior to Phase 6.3, so minimal configuration files targeting only `spiral-world-journal-prod` (`firestore` and `storage`) were created inside `spiral-world-journal/`:

- **`.firebaserc`:** Sets `"default": "spiral-world-journal-prod"`.
- **`firebase.json`:** Maps `"firestore.rules": "firestore.rules"`, `"firestore.indexes": "firestore.indexes.json"`, and `"storage.rules": "storage.rules"` with **no `hosting` block**.

---

## 2. Pre-Deployment Security Review

### Firestore Rules (`firestore.rules`)
- **Public article access:** `articles/{articleId}` permits `read` only when `resource.data.status == 'published'` or `isAuthorizedAdmin()`. Drafts and archived articles are blocked from public access.
- **Verified admin writes:** `isSignedIn()` requires `request.auth != null && request.auth.token.email_verified == true`. `isAuthorizedAdmin()` requires an active `adminUsers/{uid}` document (`active == true`) with `role` in `['editor', 'admin', 'super_admin']`.
- **Protected collections:**
  - `adminUsers/{uid}` permits read only by the matching signed-in user and enforces `allow write: if false;` on all client requests.
  - `slugReservations/{slug}` limits both read and write to `isAuthorizedAdmin()`.
  - `authors/{authorId}` allows public reads (for article bylines) and restricts writes to `isAuthorizedAdmin()`.
- **Default-deny:** Catch-all `match /{document=**}` sets `allow read, write: if false;`.

### Storage Rules (`storage.rules`)
- **Admin upload enforcement:** `/articles/covers/**`, `/articles/content/**`, and `/authors/profiles/**` allow public reads (`allow read: if true;`) and require `isAuthorizedAdmin() && isValidImageUpload()` for writes.
- **Upload constraints preserved:** Maximum size `5 * 1024 * 1024` bytes (`5 MB`), permitted MIME types restricted strictly to `image/(jpeg|png|webp|avif)` (SVGs remain disallowed on client uploads). Note: because `isValidImageUpload()` checks `request.resource != null`, client-side deletions are also blocked by design and must run server-side via Admin SDK.
- **Default-deny:** Catch-all `match /{allPaths=**}` sets `allow read, write: if false;`.

---

## 3. Firestore Index Review & Deployment Results

### Indexes Inspected (`firestore.indexes.json` vs. `lib/repositories/articles.ts`)
1. `articles`: `status ASC, publishedAt DESC` → used by `getPublishedArticles()` and `getPublishedArticleSlugs()`.
2. `articles`: `status ASC, categoryId ASC, publishedAt DESC` → used by `getPublishedArticles({ categoryId })`, `getArticlesByCategory()`, and `getRelatedArticles()`.
3. `articles`: `status ASC, featured ASC, publishedAt DESC` → used by `getFeaturedArticle()`.
4. `articles`: `status ASC, slug ASC` → matches `getArticleBySlug()` (`status == 'published'` + `slug == ...`).
5. `articles`: `status ASC, tags CONTAINS, publishedAt DESC` → prepared for indexed tag queries.

All five indexes match existing or planned queries cleanly; no unrelated indexes exist.

### Explicit Deployment Executed
Command run inside `spiral-world-journal/`:
```powershell
firebase deploy --only firestore:rules,firestore:indexes,storage --project spiral-world-journal-prod --non-interactive
```
Observed CLI output:
- `storage.rules compiled successfully`
- `firestore.rules compiled successfully`
- `deployed indexes in firestore.indexes.json successfully for (default) database`
- `released rules storage.rules to firebase.storage`
- `released rules firestore.rules to cloud.firestore`
- `Deploy complete!`

---

## 4. Post-Deployment Verification Results

1. **CLI Index Definition Check:** `firebase firestore:indexes --project spiral-world-journal-prod` returned all 5 composite indexes configured on `articles`.
2. **Composite Index Readiness Verification (No Longer `CREATING`):**
   - Immediately post-deploy, four composite queries returned `9 FAILED_PRECONDITION` (`That index is currently building and cannot be used yet`).
   - After allowing index build completion, re-running all live read-only queries against `spiral-world-journal-prod` passed with zero errors:
     - `getPublishedArticles()`: `ok: true` (`result: 0`)
     - `getPublishedArticlesByCategory()`: `ok: true` (`result: 0`)
     - `getFeaturedArticle()`: `ok: true` (`result: null`)
     - `getArticleBySlug()`: `ok: true` (`result: null`)
     - `getPublishedArticleSlugs()`: `ok: true` (`result: 0`)
     - `tagsArrayContainsQuery`: `ok: true` (`result: 0`)
3. **Database Non-Mutation Verification:**
   - Collection document counts verified after deployment: `articles: 0`, `authors: 0`, `adminUsers: 0`, `slugReservations: 0`. No documents or Storage objects were created or modified.
4. **Next.js Validation (`spiral-world-journal/`):**
   - `npm run lint`: **PASS** (`0` errors)
   - `npx tsc --noEmit`: **PASS** (`0` errors)
   - `npm run build`: **PASS** (`1499ms`, `19/19` static routes generated with **zero** `FAILED_PRECONDITION` index errors)

---

## 5. Remaining Blockers Before Live Content Publication

1. **Initial Administrator Setup:** Create the first verified email/password user in Firebase Auth and corresponding `adminUsers/{uid}` record in Firestore.
2. **Author Record Seeding:** Seed `authors/editorial-team` (`authorSchema` requires `bio` of `10–600` chars).
3. **Media Asset Staging:** Export raster WebP/PNG copies of the two SVG covers and upload the NASA cover + diagram per `docs/editorial/first-publication-asset-manifest.md`.
4. **Editorial Content Import & Publishing:** Import the three approved manuscripts from `content/articles/ready-to-publish/` cleanly when ready.
5. **Admin Dashboard / Auth UI:** Build protected `/admin` login and publishing routes in future phases.
