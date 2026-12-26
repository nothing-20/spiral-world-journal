# Spiral World Journal — Phase 7.1 Admin Article Management Foundation Report

**Date:** 2026-12-26  
**Firebase Project:** `spiral-world-journal-prod`  
**Status:** Draft article listing, creation, editing, Markdown preview, slug reservation, and server authorization implemented and verified end-to-end.

---

## 1. Files Created & Modified

### Modified Existing Files
- `lib/types/article.ts` — Added optional `seoTitle` and `metaDescription` fields to `Article` and `FirestoreArticleDocument`.
- `lib/schemas/article.ts` — Added optional `seoTitle` (`max 180`) and `metaDescription` (`max 320`) validation plus `updateDraftArticleInputSchema` (enforcing `status: "draft"`).
- `lib/firebase/mappers.ts` — Mapped optional `seoTitle` and `metaDescription` cleanly in `mapFirestoreDocToArticle()`.
- `lib/repositories/adminArticles.ts` — Added `listAdminAuthors()`, `listAdminArticles()`, `isArticleSlugAvailable()`, and transactional `updateAdminDraftArticle()`; hardened `createArticleWithSlugReservation()` to verify referenced `authors/{authorId}` existence, strip `undefined` Firestore values, check both `slugReservations/` and `articles/` slug collisions, and preserve canonical Storage paths (`normalizeCoverImageForStorage()`).
- `app/admin/page.tsx` — Enabled live workspace navigation links to `/admin/articles` and `/admin/articles/new` while keeping Publishing & Revalidation and Authors & Media as Phase 7 roadmap placeholders.
- `app/globals.css` — Appended responsive `.admin-*` styles for the articles table, toolbar, Markdown editor/preview, and sidebar metadata panels.

### Created Files
- `app/api/admin/articles/route.ts` — Protected `GET` (list/filter/search) and `POST` (CSRF-checked, draft-only draft creation).
- `app/api/admin/articles/[id]/route.ts` — Protected `GET` (retrieve single article) and `PATCH` (CSRF-checked, draft-only updates preserving original `id`, `createdAt`, `publishedAt`, author, and references).
- `app/api/admin/articles/slug-check/route.ts` — Protected `GET` endpoint validating slug syntax and uniqueness.
- `components/admin/AdminArticlesTable.tsx` — Client table with status tabs (`All articles`, `Drafts`, `Published`, `Archived`), title/slug search input, reset/clear action, and empty state.
- `components/admin/AdminArticleEditor.tsx` — Shared create/edit draft editor supporting title, auto-generated & manually editable slug with live availability check, excerpt with counter, category, comma-separated tags, Firestore author selector, optional SEO title/meta description, cover image/alt/credit, featured candidate flag, auto-estimated/editable reading time, references list builder, and `Write` / `Preview` tabs reusing `<MarkdownContent />` (`react-markdown` + `remark-gfm`).
- `app/admin/articles/page.tsx` — Protected `/admin/articles` SSR page (`getVerifiedAdminSession()` + `noindex`).
- `app/admin/articles/new/page.tsx` — Protected `/admin/articles/new` SSR page.
- `app/admin/articles/[id]/edit/page.tsx` — Protected `/admin/articles/[id]/edit` SSR page (`notFound()` on missing doc; read-only notice if non-draft).
- `docs/firebase-phase-7-1-report.md` — This report.

---

## 2. Security & Integrity Controls Verified

- **Page & API session gating:** Every `/admin/articles*` route calls `getVerifiedAdminSession()` server-side and redirects unauthenticated requests (`307` → `/admin/login`). Every `/api/admin/articles*` handler calls `requireAdminSession()` (`401`/`403`).
- **CSRF origin checks:** Mutating `POST` / `PATCH` endpoints enforce `isSameOriginAdminRequest()` (`403` on missing or cross-origin `Origin`).
- **Draft-only enforcement (Phase 7.1):** `POST /api/admin/articles` and `PATCH /api/admin/articles/[id]` reject non-draft status payloads (`400`), and `updateAdminDraftArticle()` refuses to overwrite existing `published` or `archived` documents (`403 DraftOnlyModificationError`).
- **Transactional slug & ID safety:** Both `createArticleWithSlugReservation()` and `updateAdminDraftArticle()` reserve/swap `slugReservations/{slug}` and verify `articles/` slug uniqueness atomically inside `db.runTransaction()`, preserving `id`, `createdAt`, and `publishedAt` cleanly.
- **No public leakage:** Public queries (`getPublishedArticles()`) never expose created drafts, and `npm run build` static routes remain untouched.

---

## 3. Build, Lint & E2E Test Results

### Lint, TypeCheck & Build (Executed After All Code Edits)
- `npm run lint`: **PASS** (`0` errors)
- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm run build`: **PASS** (`19/19` static routes + all new `/admin/articles*` and `/api/admin/articles*` dynamic routes)

### Live End-to-End Integration Suite (`next start` + `spiral-world-journal-prod`)
Executed using an ephemeral verified `editor` account (`swj-phase71-*`) and temporary Firestore documents (`test-draft-*`, `pub-lock-*`), then cleaned up completely afterwards:

| Test Case | Observed Outcome |
| :--- | :--- |
| Unauthenticated `GET /admin/articles`, `/new`, `/nonexistent/edit` | **PASS** (`307` → `/admin/login`) |
| Unauthenticated `GET /api/admin/articles`, `slug-check`, `POST`, `PATCH` | **PASS** (`401` without session; `403` cross-origin CSRF) |
| Invalid draft data (`title: "A"`), publish status on `POST`, nonexistent `authorId` | **PASS** (`400`, `400`, `400`) |
| Valid draft creation (`POST /api/admin/articles`) | **PASS** (`201`; public `getPublishedArticles()` returns `false` for draft) |
| Admin listing (`GET /admin/articles`, `?status=draft&q=...`, `?status=published`) & editor SSR pages | **PASS** (`200`, `listDraftFoundCount: 1`, `listPublishedCount: 0`) |
| Slug availability check (`/api/admin/articles/slug-check`) & duplicate slug `POST` | **PASS** (`available: false`, `excludeId` → `true`; duplicate `POST` → `409`) |
| Edit draft & change slug (`PATCH /api/admin/articles/[id]`) | **PASS** (`200`; `id`, `createdAt`, and `references` preserved; old slug reservation deleted, new reservation points to `id`) |
| Attempt `status: "published"` on `PATCH` / overwrite a `published` record | **PASS** (`400` / `403`) |
| Post-test cleanup check (`remainingArticles: 0`, `remainingSlugReservations: 0`, `remainingAuthUsers: 1`, `remainingAdminUsers: 1`, `remainingAuthors: 1`) | **PASS** |

---

## 4. Known Limitations & Next Phase Scope

1. **Publishing Controls Intentionally Deferred:** Changing status between `draft`, `published`, and `archived` (along with `publishedAt` management and ISR `revalidatePath()` invalidation) belongs to the next phase.
2. **Direct Storage Upload UI Not Included:** The editor currently accepts verified Firebase Storage paths or `https://` URLs cleanly; interactive drag-and-drop image upload UI belongs to a future enhancement.
3. **Manuscripts & Public Content Untouched:** The three approved manuscripts remain safely in `content/articles/ready-to-publish/` and zero public articles were published.
4. **Interactive Browser UI Inspection:** Visual layout in desktop/mobile browsers was not manually screenshot-inspected (styles use responsive breakpoints matching `globals.css`).
