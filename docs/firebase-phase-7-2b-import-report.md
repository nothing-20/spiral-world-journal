# Phase 7.2B — Firestore Draft Import Report

## Summary

All three author-approved manuscripts from `content/articles/ready-to-publish/` were imported atomically into Cloud Firestore on Firebase project `spiral-world-journal-prod` as **drafts** (`status: "draft"`, `publishedAt: null`) without overwriting existing documents, altering manuscripts, or exposing drafts to public queries, the sitemap, or the RSS feed.

---

## Target Project & Pre-Write Checks

- **Firebase Project ID:** `spiral-world-journal-prod`
- **Author Record Verified:** `authors/editorial-team` exists and passes `authorSchema` validation
- **Schema Validation:** All three import payloads passed `createArticleInputSchema` before Firestore writes
- **Media Pre-Checks:** All three cover images exist in Firebase Storage (`spiral-world-journal-prod.firebasestorage.app`)
- **Conflict Checks:** Zero pre-existing `articles/<slug>` or `slugReservations/<slug>` conflicts

---

## Imported Documents & Slug Reservations

Each article and its corresponding slug reservation were created atomically in an isolated, non-overwriting Firestore transaction:

| Source Manuscript | Firestore Article Doc | Slug Reservation Doc | Category ID | Author ID | Featured | Status | `publishedAt` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `content/articles/ready-to-publish/what-is-artificial-intelligence.md` | `articles/what-is-artificial-intelligence` | `slugReservations/what-is-artificial-intelligence` | `Technology` | `editorial-team` | `true` | `draft` | `null` |
| `content/articles/ready-to-publish/satellites-stay-in-orbit.md` | `articles/satellites-stay-in-orbit` | `slugReservations/satellites-stay-in-orbit` | `Science` | `editorial-team` | `false` | `draft` | `null` |
| `content/articles/ready-to-publish/how-to-read-research-paper.md` | `articles/how-to-read-research-paper` | `slugReservations/how-to-read-research-paper` | `Education` | `editorial-team` | `false` | `draft` | `null` |

### Field Mapping

- **Preserved schema fields:** `title`, `slug`, `excerpt`, `categoryId`, `tags`, `authorId`, `seoTitle`, `metaDescription`, `coverImage`, `coverAlt`, `imageCredit`, `bodyMarkdown`, `readingTime`, `references`, `featured`, `status` (`"draft"`), `publishedAt` (`null`), and server timestamps.
- **Stripped editorial/template-only frontmatter fields:**
  - `authorName`
  - `coverImageDescription`
  - `editorialStatus`
  - `targetPublishStatus`
  - `lastReviewedBy`
  - `lastReviewedDate`
  - `references[].accessed`
  - `references[].note`

---

## Post-Import Read-Back & Media Verification

1. **`articles/what-is-artificial-intelligence`**
   - Exists in Firestore: `true`
   - Repository mapper & schema validity: valid (`mappedValid: true`)
   - Status / `publishedAt`: `"draft"` / `null`
   - `featured`: `true`
   - `categoryId` / `authorId`: `"Technology"` / `"editorial-team"`
   - `readingTime`: `6`
   - `referencesCount`: `3`
   - SEO metadata present: `hasSeoTitle: true`, `hasMetaDescription: true`
   - Slug reservation: `slugReservations/what-is-artificial-intelligence` exists and references `what-is-artificial-intelligence`
   - Cover image HTTP status: `200`

2. **`articles/satellites-stay-in-orbit`**
   - Exists in Firestore: `true`
   - Repository mapper & schema validity: valid (`mappedValid: true`)
   - Status / `publishedAt`: `"draft"` / `null`
   - `featured`: `false`
   - `categoryId` / `authorId`: `"Science"` / `"editorial-team"`
   - `readingTime`: `8`
   - `referencesCount`: `7`
   - SEO metadata present: `hasSeoTitle: true`, `hasMetaDescription: true`
   - Slug reservation: `slugReservations/satellites-stay-in-orbit` exists and references `satellites-stay-in-orbit`
   - Cover image HTTP status: `200`
   - Inline orbital diagram check: verified accessible (`diagramOk: true`)

3. **`articles/how-to-read-research-paper`**
   - Exists in Firestore: `true`
   - Repository mapper & schema validity: valid (`mappedValid: true`)
   - Status / `publishedAt`: `"draft"` / `null`
   - `featured`: `false`
   - `categoryId` / `authorId`: `"Education"` / `"editorial-team"`
   - `readingTime`: `5`
   - `referencesCount`: `4`
   - SEO metadata present: `hasSeoTitle: true`, `hasMetaDescription: true`
   - Slug reservation: `slugReservations/how-to-read-research-paper` exists and references `how-to-read-research-paper`
   - Cover image HTTP status: `200`

---

## Counts & Public Isolation Verification

- **Total articles in Firestore:** `3`
- **Total slug reservations in Firestore:** `3`
- **Published articles returned by public queries:** `0`
- **Public featured article returned:** `null`
- **Public published slugs returned:** `0`
- **Sitemap (`sitemap.xml`):** `10` URLs total, `sitemapExposesDraft: false`
- **RSS feed (`feed.xml`):** HTTP `200`, `feedExposesDraft: false`

---

## Application Checks

Executed in `spiral-world-journal/`:

- `npm run lint` (`eslint .`) — passed (`0` errors)
- `npx tsc --noEmit` — passed (`0` errors)
- `npm run build` (`next build`, Next.js 15.5.31) — passed (`5.5s` compile, `19/19` static routes and dynamic routes built with `0` errors)

---

## Safeguards Confirmed

- No articles were published (`0` published articles).
- Source manuscripts in `content/articles/ready-to-publish/` were not modified.
- Existing Firestore rules, Storage rules, `adminUsers`, Auth accounts, `authors/editorial-team`, Vercel settings, DNS, and `spiralworld.in` were not modified.
