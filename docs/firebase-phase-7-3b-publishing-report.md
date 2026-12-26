# Phase 7.3B — Secure Article Publishing Workflow Report

**Date:** 2026-12-26  
**Firebase Project:** `spiral-world-journal-prod`  
**Status:** Implemented, built, and verified end-to-end using isolated ephemeral test clones. **All three production drafts remain unpublished (`status: "draft"`, `publishedAt: null`).**

---

## 1. Implementation Summary

### Files Created
- `lib/content/revalidation.ts` — Added `revalidatePublishedArticlePaths(article)` calling Next.js `revalidatePath()` for:
  - `/`
  - `/archive`
  - `/search`
  - `/sitemap.xml`
  - `/feed.xml`
  - `/articles/${article.slug}`
  - `/categories/${category.slug}`
  - `/tags/${tagSlug}` for every unique article tag
- `app/api/admin/articles/[id]/publish/route.ts` — Added protected `POST` endpoint enforcing:
  - Same-origin CSRF check (`isSameOriginAdminRequest()`, `403` on failure)
  - Verified active admin session (`requireAdminSession()`, `401`/`403`)
  - Explicit confirmation payload `{ confirm: true }` (`400` if absent or false)
  - Transactional publishing via `publishAdminDraftArticle(id)`
  - Immediate public cache revalidation via `revalidatePublishedArticlePaths(published)`
  - Explicit `Cache-Control: no-store, private` headers and HTTP status mapping (`404`, `409`, `400`, `500`, `503`)
- `docs/firebase-phase-7-3b-publishing-report.md` — This report.

### Files Modified
- `lib/repositories/adminArticles.ts` — Added `AlreadyPublishedError`, `InvalidPublishTransitionError`, `PublishValidationError`, `PublishConflictError`, and atomic `publishAdminDraftArticle(id)`:
  - Enforces `requireAdminSession()` and `assertAdminContext()`
  - Runs inside `db.runTransaction(...)`
  - Rejects missing articles (`404`), already-published articles (`409`), and non-draft statuses such as `archived` (`409`)
  - Validates existing Firestore fields via `mapFirestoreDocToArticle()` and `SLUG_REGEX`
  - Verifies `slugReservations/{slug}` exists inside the transaction and owns `articleId === id` (`409`), plus checks no other article shares the slug
  - Verifies `authors/{authorId}` exists and passes `authorSchema` (`400`)
  - Re-validates full publish readiness with `createArticleInputSchema` (`status: "published"`, `publishedAt`, `bodyMarkdown.length >= 100`, valid `coverImage`, `coverAlt`, `excerpt`, `title`, `readingTime`, `references`)
  - Updates only `{ status: "published", publishedAt: serverTimestamp, updatedAt: serverTimestamp }`, preserving `id`, `slug`, `authorId`, `references`, `bodyMarkdown`, `title`, `excerpt`, `categoryId`, `tags`, `coverImage`, `coverAlt`, `imageCredit`, `featured`, `readingTime`, `seoTitle`, `metaDescription`, and `createdAt`
- `components/admin/AdminArticleEditor.tsx` — Added complete publishing controls inside the edit view:
  - Saving a draft (`PATCH /api/admin/articles/[id]`) strictly preserves `status: "draft"` and updates a saved-fingerprint tracker
  - Visible **Publish article** button in the sidebar when editing a `draft` (disabled while unsaved edits exist so only the exact saved Firestore record is published)
  - Accessible confirmation modal dialog (`role="dialog"`, `aria-modal="true"`, Escape-key support) displaying **Title**, **Slug & Public URL**, **Category**, **Author**, and **16:9 Cover Image Preview**
  - **Cancel** closes the modal with zero API or Firestore changes; **Confirm & Publish** invokes `POST /api/admin/articles/[id]/publish`, locks subsequent draft edits/re-publishes, and displays a link to `/articles/${slug}`
- `app/admin/page.tsx` — Activated the **Publishing & Revalidation** navigation module (`Active — Phase 7.3B`).
- `app/globals.css` — Added accessible `.button-publish`, `.admin-publish-box`, and confirmation modal (`.admin-modal*`, `.admin-confirm-*`) styles.

---

## 2. Controlled End-to-End Test Results (`next start` + `spiral-world-journal-prod`)

Because publishing any of the three production articles without explicit approval is strictly prohibited, all controlled E2E tests were executed against a live production `next start` server (`http://127.0.0.1:3099`) using **ephemeral test user accounts** and **ephemeral cloned draft documents** matching all three real articles (`Technology`, `Science`, `Education`), followed by complete cleanup and post-cleanup production verification.

### A. Authentication & Authorization Policy Checks
| Test Case | Expected | Observed |
| --- | --- | --- |
| Inactive `adminUsers` account (`active: false`) requesting `/api/admin/session` | `403` | `403` (**PASS**) |
| Unverified Firebase Auth email (`emailVerified: false`) requesting `/api/admin/session` | `403` | `403` (**PASS**) |
| Verified active `editor` test account requesting `/api/admin/session` | `200` | `200` (**PASS**) |
| Unauthenticated `POST /api/admin/articles/[id]/publish` | `401` | `401` (**PASS**) |
| Cross-origin CSRF (`Origin: https://evil.example`) `POST .../publish` | `403` | `403` (**PASS**) |
| Attempted status bypass via `PATCH /api/admin/articles/[id]` (`{ status: "published" }`) | `400` | `400` (**PASS**) |

### B. Validation, Confirmation & Draft Privacy Checks
| Test Case | Expected | Observed |
| --- | --- | --- |
| Draft clone requested publicly (`GET /articles/<slug>`) before publish | `404` | `404` (**PASS**) |
| Draft clone exposure in `/sitemap.xml` and `/feed.xml` before publish | Absent | Absent (**PASS**) |
| Unconfirmed / cancelled confirmation (`{ confirm: false }`) | `400`, status remains `draft` | `400`, status `draft` (**PASS**) |
| Invalid short body (`< 100` chars) publish attempt | `400` | `400` (**PASS**) |
| Missing `slugReservations/{slug}` conflict publish attempt | `409` | `409` (**PASS**) |

### C. Publishing, Duplicate Prevention & Public Website Integration (All 3 Article Clones)
| Cloned Article | `POST .../publish` | Duplicate `POST` | Revalidated Paths | Live `GET /articles/<slug>` | Rendered Elements Checked |
| --- | --- | --- | --- | --- | --- |
| `what-is-artificial-intelligence` clone (`Technology`) | `200` (`published`) | `409` | `10` paths | `200` | Author, cover image URL, GFM table (`.table-scroll`), references |
| `satellites-stay-in-orbit` clone (`Science`) | `200` (`published`) | `409` | `10` paths | `200` | Author, cover image URL, inline orbital diagram (`satellites-stay-in-orbit-diagram.webp`), GFM table, references |
| `how-to-read-research-paper` clone (`Education`) | `200` (`published`) | `409` | `10` paths | `200` | Author, cover image URL, GFM table (`.table-scroll`), references |

- **Homepage (`/`):** Included all `3` published test clones (**PASS**).
- **Category pages (`/categories/technology`, `/categories/science`, `/categories/education`):** Included their matching published clones (**PASS**).
- **Archive (`/archive`):** Included all `3` published test clones; exposed `0` real drafts (**PASS**).
- **Sitemap (`/sitemap.xml`) & RSS (`/feed.xml`):** Contained only published test URLs and exposed `0` real drafts (**PASS**).

---

## 3. Build, Lint & TypeScript Verification

Executed after all Phase 7.3B code edits:
- `npm run lint` (`eslint .`) — **PASS** (`0` errors)
- `npx tsc --noEmit` — **PASS** (`0` errors)
- `npm run build` (Next.js 15.5.31) — **PASS** (`19/19` static routes + dynamic `/api/admin/articles/[id]/publish` route)

---

## 4. Post-Test Production State & Safeguards Verified

Verified directly in Firebase Auth and Cloud Firestore after cleanup:
- **Firestore `articles` count:** `3`
  - `what-is-artificial-intelligence`: `status: "draft"`, `publishedAt: null`
  - `satellites-stay-in-orbit`: `status: "draft"`, `publishedAt: null`
  - `how-to-read-research-paper`: `status: "draft"`, `publishedAt: null`
- **Firestore `slugReservations` count:** `3`
- **Firestore `authors` count:** `1` (`editorial-team`)
- **Firestore `adminUsers` count:** `1` (`super_admin`)
- **Firebase Auth users count:** `1`
- **Published articles in production:** `0`
- **Unchanged systems:** Firestore/Storage rules, approved manuscripts in `content/articles/ready-to-publish/`, Vercel settings, DNS, and `spiralworld.in` were not modified.

---

## 5. Pending Next Steps

1. **Interactive Browser UI Check (Pending Admin Sign-In):** Confirm the modal dialog visually in Chrome after signing into `/admin/login`.
2. **Explicit Publication Approval:** All three flagship drafts remain safely in `draft` status awaiting explicit human authorization to publish live.
