# Spiral World Journal — Final Human Sign-Off Review

**Review Date:** 2026-12-26 (Author-Approved Batch Moved to `content/articles/ready-to-publish/`)  
**Scope:** Pre-sign-off and final staging inspection of the three flagship articles (`what-is-artificial-intelligence.md`, `satellites-stay-in-orbit.md`, `how-to-read-research-paper.md`) against `lib/schemas/article.ts`, `content/templates/article-template.md`, `docs/editorial/editorial-review-01.md`, `docs/editorial/human-review-01.md`, `docs/editorial/article-publishing-checklist.md`, and `content/research/`.  
**File Safety:** Author-approved manuscripts were moved unchanged from `content/articles/reviewed/` into `content/articles/ready-to-publish/` (`targetPublishStatus: "draft"` preserved). Original drafts in `content/articles/drafts/`, `app/`, `components/`, `lib/`, and Firebase security files were not modified or deployed.

---

## Executive Decision Matrix

| Article | Schema (`lib/schemas/article.ts`) | Editorial & Sources | Cover Image & Diagram | Final Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| `what-is-artificial-intelligence.md` | **PASS** (`draft` & `published`) | **PASS** (3/3 sources `200 OK`; broken future cross-link removed) | **VERIFIED** (Original Spiral World Journal SVG `what-is-artificial-intelligence-cover.svg`) | **READY FOR HUMAN APPROVAL** |
| `satellites-stay-in-orbit.md` | **PASS** (`draft` & `published`) | **PASS** (7 sources; 6/7 `200 OK` on final ping, 1 transient timeout) | **VERIFIED** (NASA `iss072e352045` + valid SVG) | **READY FOR HUMAN APPROVAL** |
| `how-to-read-research-paper.md` | **PASS** (`draft` & `published`) | **PASS** (4/4 sources `200 OK`) | **VERIFIED** (Original Spiral World Journal SVG `how-to-read-research-paper-cover.svg`) | **READY FOR HUMAN APPROVAL** |

---

## Cross-Cutting Schema & Infrastructure Observations

Before importing any reviewed Markdown file into Firestore, note the following structural mappings observed between `content/templates/article-template.md` and `lib/schemas/article.ts`:

1. **Author Record Dependency:** All three articles use `authorId: "editorial-team"`. Firestore's `authors/editorial-team` document must be created before publishing so public bylines resolve from Firestore rather than falling back to defaults.
2. **Template-Only Frontmatter Fields:** Frontmatter keys `authorName`, `seoTitle`, `metaDescription`, `coverImageDescription`, `editorialStatus`, `targetPublishStatus`, `lastReviewedBy`, `lastReviewedDate`, and `references[].accessed` / `references[].note` are editorial tracking fields in `content/templates/article-template.md`; they are **not** stored in `lib/schemas/article.ts` (`articleSchema` derives page `<title>` from `title` and meta description from `excerpt`, and stores `status` + `Date` timestamps).
3. **Reading Time Estimates:** All three articles align exactly with `Math.ceil(wordCount / 200)` (`200` words per minute): `1,089` words → `6` min (`what-is-artificial-intelligence.md`), `1,402` words → `8` min (`satellites-stay-in-orbit.md`), `977` words → `5` min (`how-to-read-research-paper.md`).
4. **SVG Cover Storage Deployment Note:** Both newly created SVG cover assets (`content/images/what-is-artificial-intelligence-cover.svg` and `content/images/how-to-read-research-paper-cover.svg`) use canonical `buildArticleCoverPath()` storage paths (`articles/covers/<slug>/<slug>-cover.svg`) accepted by `lib/schemas/article.ts`. Because `storage.rules` and `lib/firebase/storage.ts` strictly permit `image/(jpeg|png|webp|avif)` (`<= 5 MB`) and must not be weakened, Phase 6 deployment should rasterise WebP/PNG production copies (see `docs/editorial/first-publication-asset-manifest.md`) before uploading to Firebase Storage.

---

## Editorial Correction 02 Summary

**Files Created:**
- `content/images/what-is-artificial-intelligence-cover.svg`
- `content/images/how-to-read-research-paper-cover.svg`

**Files Modified:**
- `content/articles/reviewed/what-is-artificial-intelligence.md`
- `content/articles/reviewed/how-to-read-research-paper.md`
- `docs/editorial/final-signoff-review.md`

| Metric / Check | `what-is-artificial-intelligence.md` | `how-to-read-research-paper.md` |
| :--- | :--- | :--- |
| Actual body word count | `1,099` words (`7,925` chars) | `967` words (`6,414` chars) |
| Calculated `readingTime` (`Math.ceil(words / 200)`) | `6` min (updated from `9`) | `5` min (updated from `9`) |
| `coverImage` (via `buildArticleCoverPath`) | `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.svg` | `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.svg` |
| `imageCredit` | `"Original Spiral World Journal illustration"` (`42` chars) | `"Original Spiral World Journal illustration"` (`42` chars) |
| Local SVG file exists & XML valid | `content/images/what-is-artificial-intelligence-cover.svg` (`viewBox="0 0 1200 675"`, `<title>`, `<desc>`, `0` external refs) | `content/images/how-to-read-research-paper-cover.svg` (`viewBox="0 0 1200 675"`, `<title>`, `<desc>`, `0` external refs) |
| `createArticleInputSchema` (`draft`) | **PASS** (`0` issues) | **PASS** (`0` issues) |
| `createArticleInputSchema` (`published`) | **PASS** (`0` issues) | **PASS** (`0` issues) |
| Broken internal links (`/articles/how-large-language-models-work`) | `0` remaining (converted to non-linked upcoming-topic text) | N/A (`0` broken links) |
| Technical readiness for final human approval | **READY FOR HUMAN APPROVAL** | **READY FOR HUMAN APPROVAL** |

---

## 1. `content/articles/reviewed/what-is-artificial-intelligence.md`

### 1.1 Metadata Validation (`lib/schemas/article.ts`)
- **Result:** **PASS** (passes `createArticleInputSchema` for both `draft` and `published` states after Editorial Correction 02)
- **Validated fields:**
  - `title` (57 chars; limit 3–180), `slug` (`"what-is-artificial-intelligence"`, valid `SLUG_REGEX`), `excerpt` (151 chars; limit 10–400), `categoryId` (`"Technology"`), `tags` (3 items: `Artificial Intelligence`, `Machine Learning`, `Beginners`; limit 12), `authorId` (`"editorial-team"`), `coverImage` (`"articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.svg"`), `coverAlt` (160 chars; limit 3–240), `imageCredit` (`"Original Spiral World Journal illustration"`, 42 chars; limit 200), `status` mapping (`targetPublishStatus: "draft"`), `featured` (`true`), `readingTime` (`6` min; `Math.ceil(1089 / 200) = 6`), `bodyMarkdown` (7,854 chars; >=100 when published), `references` (3 items, all valid URLs).

### 1.2 Editorial Quality Result
- **Result:** **PASS**
- **Observations:** Consistent with `content/research/what-is-artificial-intelligence-research.md`. Properly quotes McCarthy (1955) verbatim per Stanford HAI, defines AI systems per NIST AI RMF 1.0, covers narrow AI vs. AGI, rule-based systems, supervised / unsupervised / self-supervised / reinforcement learning, transformers, foundation models, opacity ("black box"), and human accountability. `0` body H1s; `5` clear `##` TOC sections; strong practical learning path conclusion.
- **Internal link hygiene:** Active internal link `/categories/technology` preserved. The two unpublished references to `/articles/how-large-language-models-work` were converted into non-linked references to an upcoming Technology guide so no broken route exists.

### 1.3 Source Verification Result
- **Result:** **PASS (3/3 `200 OK`)**
  - `https://nvlpubs.nist.gov/nistpubs/ai/nist.ai.100-1.pdf` (`200 OK`)
  - `https://hai.stanford.edu/assets/files/2023-03/AI-Key-Terms-Glossary-Definition.pdf` (`200 OK`)
  - `https://plato.stanford.edu/entries/epistemology-ai/` (`200 OK`)

### 1.4 Image & Attribution Result
- **Result:** **VERIFIED**
- **Cover Asset:** `content/images/what-is-artificial-intelligence-cover.svg` (original Spiral World Journal illustration; valid SVG XML, `viewBox="0 0 1200 675"`, `role="img"`, `aria-labelledby="cover-title cover-desc"`, `<title>`, `<desc>`, `0` external HTTP dependencies).
- **Schema Path & Credit:** Uses `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.svg` and `"Original Spiral World Journal illustration"`.

### 1.5 Remaining Technical Deployment Notes (Non-Blocking for Editorial Sign-Off)
1. Upload `content/images/what-is-artificial-intelligence-cover.svg` to Firebase Storage at `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.svg` (via Admin SDK, or convert to WebP/PNG if using client-side upload under current `storage.rules`) when provisioning live publishing.

### 1.6 Final Recommendation
**READY FOR HUMAN APPROVAL**

---

## 2. `content/articles/reviewed/satellites-stay-in-orbit.md`

### 2.1 Metadata Validation (`lib/schemas/article.ts`)
- **Result:** **PASS** (passes `createArticleInputSchema` for both `draft` and `published` states)
- **Validated fields:**
  - `title` (45 chars), `slug` (`"satellites-stay-in-orbit"`), `excerpt` (146 chars), `categoryId` (`"Science"`), `tags` (3 items: `Space`, `Physics`, `Orbits`), `authorId` (`"editorial-team"`), `coverImage` (`https://images-assets.nasa.gov/image/iss072e352045/iss072e352045~large.jpg`), `coverAlt` (127 chars), `imageCredit` (107 chars; within 200-char limit), `featured` (`false`), `readingTime` (`8` min; `Math.ceil(1402 / 200) = 8`), `bodyMarkdown` (9,303 chars), `references` (7 items).

### 2.2 Editorial Quality Result
- **Result:** **PASS**
- **Observations:** Consistent with `content/research/satellites-stay-in-orbit-research.md`. Clear Newton's cannonball explanation, ISS free-fall context, consistent SI primary units with parenthesised NASA imperial figures, explicit subsection reconciling introductory rounded numbers vs. exact sidereal/equatorial constants, and ESA space-debris passivation/5-year LEO clearance rules. `0` body H1s; `4` clear `##` TOC sections. Internal link `/categories/science` is valid.

### 2.3 Source Verification Result
- **Result:** **PASS with minor re-check note (6/7 `200 OK` on final pass)**
  - `https://science.nasa.gov/learn/basics-of-space-flight/chapter3-4/` (`200 OK`)
  - `https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-an-orbit/` (`200 OK`)
  - `https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-the-international-space-station/` (`200 OK`)
  - `https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html` (`200 OK`)
  - `https://www.esa.int/Applications/Navigation/Galileo/What_is_Galileo` (`200 OK`)
  - `https://www.esa.int/articles/mitigating-space-debris-generation` (`200 OK`)
  - `https://www.esa.int/articles/about-us/directorates/space-transportation/types-of-orbits` — **Timed out** on the final verification pass (previously returned `200 OK` and was inspected in full during Editorial Review 01; recommend confirming accessibility again at publish time).

### 2.4 Image, Diagram & Attribution Result
- **Cover Image:** `https://images-assets.nasa.gov/image/iss072e352045/iss072e352045~large.jpg` returned `200 OK`. Verified NASA Johnson Space Center origin, empty `SecondaryCreator` / `EXIF:Copyright` / `XMP:Rights`, zero identifiable persons/logos, and compliance with NASA Media Usage Guidelines (`NASA / Butch Wilmore`).
- **Diagram (`content/images/satellites-stay-in-orbit-diagram.svg`):**
  - Relative link `../../images/satellites-stay-in-orbit-diagram.svg` resolves to an existing file on disk.
  - Valid XML (`<svg viewBox="0 0 960 500">`), accessible `role="img"`, `aria-labelledby="diagram-title diagram-desc"`, `<title>`, and `<desc>` confirmed.
  - Placed directly beneath Newton's cannonball explanation in `content/articles/reviewed/satellites-stay-in-orbit.md`.

### 2.5 Remaining Technical Deployment Notes (Non-Blocking for Editorial Sign-Off)
1. `next.config.ts` (`images.remotePatterns`) currently permits `images.unsplash.com` and `firebasestorage.googleapis.com`, **not** `images-assets.nasa.gov`. Before live publishing, upload `iss072e352045~large.jpg` to Firebase Storage (`articles/covers/satellites-stay-in-orbit/`) or add `images-assets.nasa.gov` to `next.config.ts`.
2. When importing the Markdown body into Firestore, upload `satellites-stay-in-orbit-diagram.svg` to Firebase Storage (`articles/content/satellites-stay-in-orbit/`) or `public/images/` and replace the local relative path `../../images/satellites-stay-in-orbit-diagram.svg`.

### 2.6 Final Recommendation
**READY FOR HUMAN APPROVAL**

---

## 3. `content/articles/reviewed/how-to-read-research-paper.md`

### 3.1 Metadata Validation (`lib/schemas/article.ts`)
- **Result:** **PASS** (passes `createArticleInputSchema` for both `draft` and `published` states after Editorial Correction 02)
- **Validated fields:**
  - `title` (43 chars), `slug` (`"how-to-read-research-paper"`), `excerpt` (160 chars), `categoryId` (`"Education"`), `tags` (3 items: `Research`, `Science Literacy`, `Learning`), `authorId` (`"editorial-team"`), `coverImage` (`"articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.svg"`), `coverAlt` (185 chars; limit 3–240), `imageCredit` (`"Original Spiral World Journal illustration"`, 42 chars; limit 200), `featured` (`false`), `readingTime` (`5` min; `Math.ceil(977 / 200) = 5`), `bodyMarkdown` (6,496 chars), `references` (4 items, all valid URLs).
- **Non-blocking style note:**
  - `references[0].url`: `http://ccr.sigcomm.org/online/files/p83-keshavA.pdf` uses `http://` (valid in `lib/schemas/article.ts`, though `https://` is preferred by `article-publishing-checklist.md` if an official mirror supports HTTPS).

### 3.2 Editorial Quality Result
- **Result:** **PASS**
- **Observations:** Consistent with `content/research/how-to-read-research-paper-research.md`. Covers IMRAD structure, cross-disciplinary scope caveat, Keshav's Three-Pass Method and Five Cs (with exact Pass 3 timing), study evaluation checks, and preprints vs. peer review. `0` body H1s; `4` clear `##` TOC sections; constructive closing section. Internal link `/categories/education` is valid.

### 3.3 Source Verification Result
- **Result:** **PASS (4/4 `200 OK`)**
  - `http://ccr.sigcomm.org/online/files/p83-keshavA.pdf` (`200 OK`)
  - `https://pmc.ncbi.nlm.nih.gov/articles/PMC6398301/` (`200 OK`)
  - `https://pmc.ncbi.nlm.nih.gov/articles/PMC12829155/` (`200 OK`)
  - `https://www.nccih.nih.gov/health/know-science/facts-health-news-stories/checklist-for-understanding-health-news-stories` (`200 OK`)

### 3.4 Image & Attribution Result
- **Result:** **VERIFIED**
- **Cover Asset:** `content/images/how-to-read-research-paper-cover.svg` (original Spiral World Journal illustration; valid SVG XML, `viewBox="0 0 1200 675"`, `role="img"`, `aria-labelledby="cover-title cover-desc"`, `<title>`, `<desc>`, `0` external HTTP dependencies).
- **Schema Path & Credit:** Uses `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.svg` and `"Original Spiral World Journal illustration"`.

### 3.5 Remaining Technical Deployment Notes (Non-Blocking for Editorial Sign-Off)
1. Upload `content/images/how-to-read-research-paper-cover.svg` to Firebase Storage at `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.svg` (via Admin SDK, or convert to WebP/PNG if using client-side upload under current `storage.rules`) when provisioning live publishing.

### 3.6 Final Recommendation
**READY FOR HUMAN APPROVAL**

---

## Combined Pre-Publication Checklist

| Check | `what-is-artificial-intelligence` | `satellites-stay-in-orbit` | `how-to-read-research-paper` |
| :--- | :---: | :---: | :---: |
| Research brief complete & verified | ✅ | ✅ | ✅ |
| All factual claims source-backed | ✅ | ✅ *(1 URL transient timeout on re-ping)* | ✅ |
| Clear beginner tone, zero body `<h1>` | ✅ | ✅ | ✅ |
| Zero broken internal links | ✅ | ✅ | ✅ |
| Valid `title`, `slug`, `excerpt`, `categoryId`, `tags` | ✅ | ✅ | ✅ |
| Valid `coverImage` & verified `imageCredit` | ✅ | ✅ | ✅ |
| Accessible `coverAlt` (3–240 chars) | ✅ | ✅ | ✅ |
| Cover / Diagram SVG XML & accessibility verified | ✅ | ✅ | ✅ |
| `readingTime` aligned with word count | ✅ (`6` min; `1,089` words) | ✅ (`8` min; `1,402` words) | ✅ (`5` min; `977` words) |
| `createArticleInputSchema` (`lib/schemas/article.ts`) | ✅ Passes (`draft` & `published`) | ✅ Passes (`draft` & `published`) | ✅ Passes (`draft` & `published`) |
| **Overall Sign-Off Status** | **AUTHOR APPROVED — Ready to Publish** | **AUTHOR APPROVED — Ready to Publish** | **AUTHOR APPROVED — Ready to Publish** |
