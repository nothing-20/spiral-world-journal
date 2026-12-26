# Phase 7.3A — Complete Article Preview and Visual QA Report

**Date:** 2026-12-26  
**Firebase Project:** `spiral-world-journal-prod`  
**Scope:** Admin article preview inspection, Firestore draft data & Markdown rendering audit, Firebase Storage media verification, and responsive CSS audit for the three staged draft articles.

---

## 1. Executive Summary

All three staged draft articles in Firestore (`what-is-artificial-intelligence`, `satellites-stay-in-orbit`, `how-to-read-research-paper`) load valid schema-compliant draft metadata (`status: "draft"`, `publishedAt: null`, `authorId: "editorial-team"` → `Spiral World Editorial Team`), valid Markdown structure, and HTTP `200` (`image/webp`) assets in Firebase Storage.

During the inspection of the existing admin editor (`components/admin/AdminArticleEditor.tsx`) and stylesheet (`app/globals.css`), **two genuine preview/layout defects** were identified and fixed:

1. **Incomplete Editorial Preview in `AdminArticleEditor.tsx`:** The `Preview` tab previously rendered only `<MarkdownContent markdown={bodyMarkdown} />`, omitting the article title, excerpt, category label, reading time, author byline, tags, cover image + alt/credit, table-of-contents outline, references list, SEO metadata snippet, and sidebar cover thumbnail preview.
2. **Flex/Grid Overflow Guards in `app/globals.css`:** `.admin-editor-main`, `.admin-editor-sidebar`, `.admin-panel`, `.admin-markdown-preview`, and `.article-references ol/a` lacked `min-width: 0` and `overflow-wrap: break-word` safeguards, risking horizontal expansion around wide tables or long reference links on narrow tablet/mobile viewports.

**Browser Visual QA Limitation:** Live Chrome DevTools browser inspection at desktop, tablet, and mobile viewports could **not** be completed in this environment because Chrome remote debugging was not active (`DevToolsActivePort` missing) and `/admin` routes require interactive administrator sign-in. Responsive layout and visual checks below clearly separate **verified SSR HTML / code / HTTP checks** from **unverified live browser viewport rendering**.

---

## 2. Draft Data, Metadata & Markdown QA Results

Verified directly against Firestore (`articles/*` and `authors/editorial-team`), `MarkdownContent` (`react-markdown` + `remark-gfm`) rendered via `react-dom/server`, `extractMarkdownHeadings`, and `HEAD` HTTP checks against Firebase Storage:

### A. `what-is-artificial-intelligence`

- **Title:** `What Is Artificial Intelligence? A Clear Beginner's Guide`
- **Status / PublishedAt / Featured:** `draft` / `null` / `true`
- **Category & Reading Time:** `Technology` (`Technology & Innovation`) · `6 min read`
- **Excerpt:** `151` chars (valid)
- **Tags:** `Artificial Intelligence`, `Machine Learning`, `Beginners`
- **Author:** `editorial-team` (`Spiral World Editorial Team`)
- **SEO Metadata:**
  - `seoTitle`: `What Is Artificial Intelligence? A Clear Beginner's Guide`
  - `metaDescription`: `A clear, accurate introduction to artificial intelligence: how rule-based and machine learning systems work, everyday uses, and real technical limits.`
- **Cover Image & Credit:**
  - Storage URL (`articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.webp`): HTTP `200`, `image/webp`, `81,856` bytes
  - `coverAlt`: `160` chars
  - `imageCredit`: `Original Spiral World Journal illustration`
- **Markdown Rendering (`renderToStaticMarkup`):**
  - Headings: `0` H1s (body clean), `5` H2s, `3` H3s; all `5` TOC section IDs match rendered headings
  - Paragraphs & Emphasis: `15` `<p>`, `32` `<strong>`, `3` `<em>`
  - Lists & Tables: `3` `<ul>`, `2` `<ol>`, `1` `<div class="table-scroll"><table>`
  - Links & References: `1` internal link (`/categories/technology` — `"modern technology"`), `3` structured references

### B. `satellites-stay-in-orbit`

- **Title:** `How Do Satellites Stay in Orbit Around Earth?`
- **Status / PublishedAt / Featured:** `draft` / `null` / `false`
- **Category & Reading Time:** `Science` (`Science & Discovery`) · `8 min read`
- **Excerpt:** `146` chars (valid)
- **Tags:** `Space`, `Physics`, `Orbits`
- **Author:** `editorial-team` (`Spiral World Editorial Team`)
- **SEO Metadata:**
  - `seoTitle`: `How Do Satellites Stay in Orbit Around Earth?`
  - `metaDescription`: `Learn how gravity and orbital velocity keep satellites in continuous free fall around Earth, and how LEO, MEO, and geostationary orbits work.`
- **Cover Image & Credit:**
  - Storage URL (`articles/covers/satellites-stay-in-orbit/satellites-stay-in-orbit-cover.webp`): HTTP `200`, `image/webp`, `135,150` bytes
  - `coverAlt`: `127` chars
  - `imageCredit`: `NASA / Butch Wilmore (NASA ID: iss072e352045, Dec. 9, 2024) — https://images.nasa.gov/details/iss072e352045`
- **Inline Orbital Diagram & Markdown Rendering (`renderToStaticMarkup`):**
  - Inline diagram `<img>`: rendered cleanly via `defaultUrlTransform`, URL HTTP `200`, `image/webp`, `124,484` bytes (`articles/content/satellites-stay-in-orbit/satellites-stay-in-orbit-diagram.webp`)
  - Headings: `0` H1s, `4` H2s, `3` H3s; all `4` TOC section IDs match rendered headings
  - Paragraphs & Emphasis: `14` `<p>`, `51` `<strong>`, `5` `<em>`
  - Lists & Tables: `4` `<ul>`, `0` `<ol>`, `1` `<div class="table-scroll"><table>`
  - Links & References: `1` internal link (`/categories/science` — `"physics and orbital motion"`), `7` structured references

### C. `how-to-read-research-paper`

- **Title:** `How to Read and Understand a Research Paper`
- **Status / PublishedAt / Featured:** `draft` / `null` / `false`
- **Category & Reading Time:** `Education` (`Education & Knowledge`) · `5 min read`
- **Excerpt:** `160` chars (valid)
- **Tags:** `Research`, `Science Literacy`, `Learning`
- **Author:** `editorial-team` (`Spiral World Editorial Team`)
- **SEO Metadata:**
  - `seoTitle`: `How to Read and Understand a Research Paper: A Step-by-Step Guide`
  - `metaDescription`: `Learn S. Keshav's three-pass method for reading research papers efficiently, how IMRAD sections work, and key questions for evaluating evidence.`
- **Cover Image & Credit:**
  - Storage URL (`articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.webp`): HTTP `200`, `image/webp`, `65,834` bytes
  - `coverAlt`: `185` chars
  - `imageCredit`: `Original Spiral World Journal illustration`
- **Markdown Rendering (`renderToStaticMarkup`):**
  - Headings: `0` H1s, `4` H2s, `3` H3s; all `4` TOC section IDs match rendered headings
  - Paragraphs & Emphasis: `12` `<p>`, `32` `<strong>`, `2` `<em>`
  - Lists & Tables: `3` `<ul>`, `2` `<ol>`, `1` `<div class="table-scroll"><table>`
  - Links & References: `1` internal link (`/categories/education` — `"education and research"`), `4` structured references

---

## 3. Firebase Storage Asset Verification

All four WebP assets stored in `spiral-world-journal-prod.firebasestorage.app` were visually inspected via the local prepared files (`content/images/prepared/*.webp`) and verified via HTTP `HEAD` requests:

| Asset | Storage Object Path | HTTP Status | MIME Type | Size (Bytes) | Visual Check |
| --- | --- | --- | --- | --- | --- |
| AI Cover | `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.webp` | `200` | `image/webp` | `81,856` | Clean 16:9 dark editorial illustration, sharp typography, no cropping |
| Satellites Cover | `articles/covers/satellites-stay-in-orbit/satellites-stay-in-orbit-cover.webp` | `200` | `image/webp` | `135,150` | Clean 16:9 NASA CubeSat ISS photo above Earth's horizon |
| Research Paper Cover | `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.webp` | `200` | `image/webp` | `65,834` | Clean 16:9 IMRAD & Three-Pass editorial illustration, no cropping |
| Orbital Diagram | `articles/content/satellites-stay-in-orbit/satellites-stay-in-orbit-diagram.webp` | `200` | `image/webp` | `124,484` | Two-panel Newton's cannonball & proportional LEO/MEO/GEO diagram, legible labels |

---

## 4. Defects Discovered & Fixes Implemented

1. **`components/admin/AdminArticleEditor.tsx` — Complete Editorial Preview & Cover Thumbnail**
   - Added `resolveClientPreviewImageUrl()` supporting both resolved `https://` URLs and `articles/covers/...` / `articles/content/...` storage paths.
   - Added a 16:9 cover thumbnail preview inside the **Cover Image & Credit** sidebar panel with an `onError` notice if an image fails to load.
   - Upgraded the editor **Preview** tab to render the complete article structure: category + reading time label, article title (`<h2>`), excerpt, author byline (`By Spiral World Editorial Team · Draft preview`), tags, 16:9 cover figure (`coverAlt` + `imageCredit` + load-error fallback), interactive **In This Article** TOC links matching rendered section IDs, `<MarkdownContent />`, **References & Further Reading**, and an **SEO Metadata Preview** card (`seoTitle`, canonical path, `metaDescription`).
   - Verified preview toggling uses local React state only and cannot publish or mutate other Firestore articles (`updateDraftArticleInputSchema` and `PATCH /api/admin/articles/[id]` strictly enforce `status: "draft"` on the single target `id`).

2. **`app/globals.css` — Responsive Preview & Overflow Safeguards**
   - Added `min-width: 0` / `max-width: 100%` to `.admin-editor-main`, `.admin-editor-sidebar`, `.admin-panel`, and `.admin-markdown-preview` so wide GFM tables scroll cleanly inside `.table-scroll` instead of pushing flex/grid columns wider than the viewport on tablet (`<= 960px`) and mobile (`<= 640px`).
   - Added `overflow-wrap: break-word` to `.admin-markdown-preview`, `.article-references ol`, and `.article-references a`.
   - Added `.admin-preview-*` and `.admin-cover-thumb` styles preserving the existing Spiral World Journal palette, serif/sans typography, and layout.

3. **Preserved Unchanged:**
   - Public homepage, public article layout (`app/articles/[slug]/page.tsx`), `MarkdownContent.tsx`, approved manuscripts (`content/articles/ready-to-publish/*.md`), Firestore documents (`3` drafts, `0` published), security rules, Auth/adminUsers, DNS, Vercel config, and `spiralworld.in`.

---

## 5. Responsive Layout & Browser Verification Status

- **Code & CSS Media Query Audit (Verified):**
  - Desktop (`> 960px`): two-column editor grid (`minmax(0, 1fr) 340px`), `.table-scroll` table containment, sticky/aligned sidebar panels.
  - Tablet (`<= 960px`): single-column `.admin-editor-grid`, 2-column `.admin-two-col`.
  - Mobile (`<= 640px`): single-column `.admin-two-col`, vertical `.admin-slug-row`, `.table-scroll` horizontal scroll for tables, `overflow-wrap: break-word` on references and URLs.
- **Live Browser Rendering & Console Check (NOT VERIFIED):**
  - `browser` subagent could not connect to Chrome (`Could not find DevToolsActivePort for chrome`), and `/admin` routes require interactive administrator login. Therefore, live pixel rendering, interactive tab switching, `naturalWidth` DOM assertions, and browser runtime console logs across `1440x900`, `768x1024`, and `375x812` remain unverified in an automated browser.

---

## 6. Commands & Checks Executed

| Check / Command | Scope | Outcome |
| --- | --- | --- |
| `npx tsx --tsconfig tsconfig.json ".../verify-markdown-ssr.cts"` | Live Firestore draft read-back, `authorId` lookup, `react-dom/server` `MarkdownContent` rendering, TOC anchor matching, and Firebase Storage HTTP `HEAD` checks | **PASS** (`3/3` drafts valid, `0` H1s in body, `4/4` images HTTP `200` `image/webp`) |
| `npm run lint` (`eslint .`) | Full workspace ESLint check after all code edits | **PASS** (`0` errors) |
| `npx tsc --noEmit` | Full TypeScript type check after all code edits | **PASS** (`0` errors) |
| `npm run build` | Next.js 15.5.31 production build after all code edits | **PASS** (`19/19` static routes + dynamic admin/API routes) |

---

## 7. Remaining Limitations & Recommended Next Steps

1. **Manual Interactive Browser Check (Recommended before publishing):**
   - Sign in at `http://localhost:3000/admin/login` (or enable Chrome remote debugging via `chrome://inspect/#remote-debugging` if you want automated browser QA).
   - Open each draft in `/admin/articles/[id]/edit`, toggle **Preview**, and confirm desktop, tablet (`768px`), and mobile (`375px`) layouts render cleanly with zero DevTools console errors.
2. **Next Phase (Publishing Workflow — when ready):**
   - Proceed to implementing controlled editorial publishing (`draft` → `published` with `publishedAt`, `featured` management, and `revalidatePath` ISR cache invalidation) once human visual verification is complete.
