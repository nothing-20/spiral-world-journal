# Spiral World Journal — Phase 7.2A Import Readiness & Dry-Run Report

**Date:** 2026-12-26  
**Firebase Project:** `spiral-world-journal-prod`  
**Mode:** Strictly Read-Only Audit (zero Firestore documents, slug reservations, Storage objects, Auth records, or manuscripts created or modified).

---

## 1. Environment, Author & Administrator Readiness

| Check | Status | Observed Value |
| :--- | :---: | :--- |
| Target Firebase Project & Bucket | **PASS** | `spiral-world-journal-prod` / `spiral-world-journal-prod.firebasestorage.app` |
| `authors/editorial-team` Exists & Passes `authorSchema` | **PASS** | `editorialAuthorExists: true`, `editorialAuthorValid: true` |
| Super Administrator Active & Authorized | **PASS** | `superAdminCount: 1`, `superAdminReady: true` |
| Existing `articles/` & `slugReservations/` Count | **CLEAN** | `articles: 0`, `slugReservations: 0` |
| Public Queries Enforce `status == "published"` | **PASS** | `getPublishedArticles`: `0`, `getFeaturedArticle`: `null`, `getPublishedArticleSlugs`: `0` |

---

## 2. Per-Manuscript Import Audit & Plan

All three approved manuscripts in `content/articles/ready-to-publish/` were parsed, checked against live Firestore and Storage, and validated with both `createArticleInputSchema` (draft) and `articleSchema` (`lib/schemas/article.ts`):

### Article 1 — `content/articles/ready-to-publish/what-is-artificial-intelligence.md`
- **Proposed Deterministic Document ID:** `what-is-artificial-intelligence`
- **Title:** `What Is Artificial Intelligence? A Clear Beginner's Guide`
- **Slug:** `what-is-artificial-intelligence`
- **Category / Tags:** `Technology` · `["Artificial Intelligence", "Machine Learning", "Beginners"]`
- **Author ID:** `editorial-team` (verified in Firestore)
- **Word Count / Reading Time:** `1,089` words · `6` minutes
- **SEO Fields:** `seoTitle` (`57` chars), `metaDescription` (`150` chars), `excerpt` (`151` chars)
- **References:** `3` verified entries (`NIST AI RMF 1.0`, `Stanford HAI`, `Stanford Encyclopedia of Philosophy`)
- **Media References:**
  - `coverImage`: `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.webp` (`existsInStorage: true`, `image/webp`, `81,856` bytes, public HTTP `200`)
  - `coverAlt`: `160` chars · `imageCredit`: `"Original Spiral World Journal illustration"` (`42` chars)
- **Expected Status:** `draft` (`publishedAt: null`, `featured: true`)
- **Schema Validation:** `createArticleInputSchema`: **PASS** · `articleSchema`: **PASS**
- **Duplicate / Conflict Check:** `docIdExists: false`, `slugQueryExists: false`, `slugReservationExists: false`

### Article 2 — `content/articles/ready-to-publish/satellites-stay-in-orbit.md`
- **Proposed Deterministic Document ID:** `satellites-stay-in-orbit`
- **Title:** `How Do Satellites Stay in Orbit Around Earth?`
- **Slug:** `satellites-stay-in-orbit`
- **Category / Tags:** `Science` · `["Space", "Physics", "Orbits"]`
- **Author ID:** `editorial-team` (verified in Firestore)
- **Word Count / Reading Time:** `1,402` words · `8` minutes
- **SEO Fields:** `seoTitle` (`45` chars), `metaDescription` (`141` chars), `excerpt` (`146` chars)
- **References:** `7` verified entries (NASA & ESA)
- **Media References:**
  - `coverImage`: `articles/covers/satellites-stay-in-orbit/satellites-stay-in-orbit-cover.webp` (`existsInStorage: true`, `image/webp`, `135,150` bytes, public HTTP `200`)
  - `coverAlt`: `127` chars · `imageCredit`: `"NASA / Butch Wilmore (NASA ID: iss072e352045, Dec. 9, 2024) — https://images.nasa.gov/details/iss072e352045"` (`107` chars)
  - Inline diagram in `bodyMarkdown`: matches resolved Storage URL for `articles/content/satellites-stay-in-orbit/satellites-stay-in-orbit-diagram.webp` (`storageObjectExists: true`, `image/webp`, HTTP `200`)
- **Expected Status:** `draft` (`publishedAt: null`, `featured: false`)
- **Schema Validation:** `createArticleInputSchema`: **PASS** · `articleSchema`: **PASS**
- **Duplicate / Conflict Check:** `docIdExists: false`, `slugQueryExists: false`, `slugReservationExists: false`

### Article 3 — `content/articles/ready-to-publish/how-to-read-research-paper.md`
- **Proposed Deterministic Document ID:** `how-to-read-research-paper`
- **Title:** `How to Read and Understand a Research Paper`
- **Slug:** `how-to-read-research-paper`
- **Category / Tags:** `Education` · `["Research", "Science Literacy", "Learning"]`
- **Author ID:** `editorial-team` (verified in Firestore)
- **Word Count / Reading Time:** `977` words · `5` minutes
- **SEO Fields:** `seoTitle` (`65` chars), `metaDescription` (`144` chars), `excerpt` (`160` chars)
- **References:** `4` verified entries (S. Keshav, Jawaid & Jawaid `PMC6398301`, `PMC12829155`, NIH/NCCIH)
- **Media References:**
  - `coverImage`: `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.webp` (`existsInStorage: true`, `image/webp`, `65,834` bytes, public HTTP `200`)
  - `coverAlt`: `185` chars · `imageCredit`: `"Original Spiral World Journal illustration"` (`42` chars)
- **Expected Status:** `draft` (`publishedAt: null`, `featured: false`)
- **Schema Validation:** `createArticleInputSchema`: **PASS** · `articleSchema`: **PASS**
- **Duplicate / Conflict Check:** `docIdExists: false`, `slugQueryExists: false`, `slugReservationExists: false`

---

## 3. Planned Import Operations (For Subsequent Phase 7.2B Execution)

When Phase 7.2B is authorized, perform the following atomic operations per manuscript using Firebase Admin SDK (`spiral-world-journal-prod`):

1. Re-parse the approved `.md` file from `content/articles/ready-to-publish/` and extract only schema-supported fields (`title`, `slug`, `excerpt`, `categoryId`, `tags`, `bodyMarkdown`, `authorId`, `coverImage`, `coverAlt`, `imageCredit`, `featured`, `references`, `readingTime`, `seoTitle`, `metaDescription`; forcing `status: "draft"` and `publishedAt: null`). Template editorial tracking keys (`authorName`, `coverImageDescription`, `editorialStatus`, `targetPublishStatus`, `lastReviewedBy`, `lastReviewedDate`, `references[].accessed`, `references[].note`) are omitted cleanly.
2. Validate with `createArticleInputSchema.parse(...)` and verify `authors/{authorId}` exists.
3. Run a Firestore transaction targeting deterministic ID `articles/{slug}` and `slugReservations/{slug}`:
   - If both `articles/{slug}` and `slugReservations/{slug}` already exist pointing to each other, skip idempotently without overwriting.
   - If only one exists or another document owns the slug, abort with a conflict report.
   - Otherwise, execute `tx.create(slugRef, { slug, articleId: slug, createdAt: nowTimestamp })` and `tx.create(articleRef, { ...validated, createdAt: nowTimestamp, updatedAt: nowTimestamp })`. *(Note: `createArticleWithSlugReservation()` in `lib/repositories/adminArticles.ts` uses an auto-ID by default; Phase 7.2B can either accept an optional deterministic `articleId` or execute a dedicated deterministic import helper using `articles/{slug}`.)*
4. Verify after import that all 3 records appear as `draft` in `/admin/articles`, pass `getAdminArticleById(slug)` + `mapFirestoreDocToArticle()`, and remain excluded (`0` results) from `getPublishedArticles()`.
