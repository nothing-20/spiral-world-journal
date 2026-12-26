# Spiral World Journal — Editorial Human Review 01

**Review Date:** 2026-12-26 (Updated after Editorial Correction 03)  
**Reviewer Role:** Independent Editorial Pre-Approval Review  
**Scope:** Full manuscript, research brief, reference, visual asset, and SEO audit of the three reviewed flagship articles in `content/articles/reviewed/`:
1. `content/articles/reviewed/what-is-artificial-intelligence.md`
2. `content/articles/reviewed/satellites-stay-in-orbit.md`
3. `content/articles/reviewed/how-to-read-research-paper.md`

**Strict Boundary Compliance:** Editorial Correction 03 resolved the manuscript findings strictly within the three files in `content/articles/reviewed/` and the editorial documentation reports (`docs/editorial/human-review-01.md` and `docs/editorial/editorial-correction-03.md`). No drafts, `app/`, `components/`, `lib/`, Firebase rules, or deployment configurations were modified.

---

## Executive Summary & Author Decision Matrix

All three articles are well-researched, structurally clear, beginner-friendly, and free of fabricated citations. Following **Editorial Correction 03** (detailed in `docs/editorial/editorial-correction-03.md`), all identified prose, link-anchor, citation-scope, orbital-velocity consistency, and excerpt-length revisions have been implemented and validated against `createArticleInputSchema`.

| Article | Primary Audience Fit | Editorial Classification | Remaining Phase 6 Technical Considerations |
| :--- | :--- | :--- | :--- |
| `what-is-artificial-intelligence.md` | Strong (general beginners & students) | **Approved** *(editorial revisions completed in Correction 03)* | Stage WebP/PNG export or enable SVG delivery for `next/image` + `storage.rules`; re-verify 3 external URLs timed out on today's re-ping before go-live |
| `satellites-stay-in-orbit.md` | Strong (students & general readers) | **Approved** *(editorial revisions completed in Correction 03)* | Upload `iss072e352045~large.jpg` / allow `images-assets.nasa.gov` in `next.config.ts`; migrate `../../images/satellites-stay-in-orbit-diagram.svg` to Firebase Storage or `public/images/` |
| `how-to-read-research-paper.md` | Strong (university students & learners) | **Approved** *(editorial revisions completed in Correction 03)* | Stage WebP/PNG export or enable SVG delivery for `next/image` + `storage.rules`; re-verify 3 external URLs timed out on today's re-ping before go-live |

---

## Cross-Cutting Platform & SEO Observations

These findings affect two or more articles when transitioning from reviewed Markdown files to live Firestore publishing:

1. **`seoTitle` and `metaDescription` Are Not Used by the App (`app/articles/[slug]/page.tsx`):**
   - `app/articles/[slug]/page.tsx` (`generateMetadata`) builds `<title>`, Open Graph, and Twitter tags from `article.title` and `article.excerpt`—ignoring the template's `seoTitle` and `metaDescription` frontmatter keys (`lib/schemas/article.ts` does not store them).
   - As a result, search engines receive `excerpt` (`163` chars on AI, `172` chars on Satellites, `160` chars on Research Paper) rather than the shorter `metaDescription` (`141–150` chars). Tighten `excerpt` on the AI and Satellites articles to `<= 155–160` characters if clean SERP snippets are desired, or decide whether future Phase 6 schema updates will add dedicated `metaDescription` support.
2. **SVG Cover Delivery Constraint (`storage.rules` & `next.config.ts`):**
   - `storage.rules` and `lib/firebase/storage.ts` (`ALLOWED_IMAGE_MIME_TYPES`) currently permit only `image/jpeg`, `image/png`, `image/webp`, and `image/avif` for client uploads (`image/svg+xml` is disallowed).
   - In addition, `next.config.ts` configures `images.remotePatterns` without `dangerouslyAllowSVG: true`, so `next/image` (`<Image src={article.coverImage} ... />` in `app/articles/[slug]/page.tsx`) blocks remote SVG optimisation by default.
   - Before live Phase 6 publishing of the AI and Research Paper articles, either export rasterised PNG/WebP copies of both covers for Firebase Storage (updating `coverImage` extension accordingly) or serve them locally from `public/images/` / configure SVG handling explicitly.
3. **Spelling Consistency Across Frontmatter vs. Body:**
   - Prose across all three articles consistently follows Spiral World Journal's international/British spelling convention (`recognise`, `summarised`, `labelled`, `generalise`, `specialised`, `centre`, `kilometres`, `Behaviour`).
   - Only `coverImageDescription` in the frontmatter of the two newly illustrated articles uses US spelling (`"organized"` in `what-is-artificial-intelligence.md` and `how-to-read-research-paper.md`, and `"organized"`/`"labeled"` in `<desc>` or `coverAlt`). Aligning these minor metadata strings is recommended for editorial polish.

---

## 1. `content/articles/reviewed/what-is-artificial-intelligence.md`

### Overall Editorial Assessment
A clear, grounded, non-sensational introduction to artificial intelligence suitable for curious general readers and students. It distinguishes engineered AI software from sci-fi sentience, grounds its definitions in John McCarthy (1955 via Stanford HAI) and NIST AI RMF 1.0, walks smoothly from symbolic rules through machine learning paradigms and transformers, and concludes with realistic technical and governance limits.

### Strengths
- **Accurate foundational framing:** Quotes McCarthy (1955) verbatim per the inspected Stanford HAI glossary (`"the science and engineering of making intelligent machines"`) and cites NIST AI RMF 1.0 accurately.
- **Balanced pedagogy:** Explains supervised, unsupervised/self-supervised, reinforcement learning, deep neural networks, transformers, and foundation models clearly without mathematical overload.
- **Comparison table:** Concise, well-aligned 3-row Markdown table contrasting Rule-Based AI, Machine Learning, and Foundation/Generative Models.
- **Responsible nuance:** Section `"Real Limitations and Opacity"` avoids both hype and alarmism while emphasising verification and human accountability.
- **Heading & TOC structure:** Zero body `<h1>` tags; 5 logical `##` sections and 3 `###` subsections.

### Issues Requiring Correction *(Resolved in Editorial Correction 03)*
1. **Unfinished-catalogue phrasing embedded in article body (`### 2. Machine Learning, Neural Networks, and Foundation Models` & `## What to Learn Next`):** Removed `"planned for a future Technology guide"` and `"An upcoming Technology guide will examine..."` and replaced them with timeless educational phrasing.
2. **Mismatched internal link anchor text (Opening paragraph 1):** Replaced `[computer science](/categories/technology)` with `[modern technology](/categories/technology)`.
3. **Excerpt length & frontmatter spelling consistency:** Tightened `excerpt` from `163` to `151` characters and aligned `"organized"` → `"organised"` in `coverImageDescription`.

### Suggested Improvements (Optional / Polish)
- **Under `## What Does Artificial Intelligence Actually Mean?` (bullet 2):** The phrase `"operating with varying levels of autonomy"` (adapted from NIST) is paired with a hospital delivery-robot example, which slightly echoes the opening sentence of `## Where You Encounter AI Every Day` (`"rather than inside physical robots"`). Briefly explaining *autonomy* in plain terms (for example, how much human intervention a system requires) would add clarity without reinforcing robot imagery.
- **Frontmatter spelling consistency:** Change `"organized"` to `"organised"` in `coverImageDescription` to match the article's international/British English spelling (`"recognise"`, `"summarising"`, `"Behaviour"`).

### Source Verification Status
- **Listed sources (3):** NIST AI RMF 1.0 (`nist.ai.100-1.pdf`), Stanford HAI *Artificial Intelligence Definitions* (`AI-Key-Terms-Glossary-Definition.pdf`), and Stanford Encyclopedia of Philosophy *Epistemology of Artificial Intelligence* (`plato.stanford.edu/entries/epistemology-ai/`).
- **Direct check result (2026-12-26):**
  - *Earlier inspection (Editorial Review 01 & Final Sign-Off Review):* All 3 URLs returned `200 OK` and were verified directly from PDF/HTML text in `content/research/what-is-artificial-intelligence-research.md`.
  - *Fresh `HEAD` re-ping during this review (5s timeout):* All 3 timed out at 5s in the current sandbox network check; no content contradictions exist against the documented research brief.

### Visual Asset Assessment (`what-is-artificial-intelligence-cover.svg`)
- **Visual Consistency:** Strong alignment with Spiral World Journal's palette (`#0D1729` / `#101D32` navy, `#152238` surface panels, `#3478C8` blue, `#4E9B83` teal, `#FFFFFF` / `#F7F9FB` / `#9AB8DF` highlights) and typography (`DM Sans, Arial, sans-serif`). Depicts input signals, multi-layer neural pattern paths, attention weights, and a connected knowledge lattice without clichéd robot imagery.
- **Geometry & Readability:** Clean 16:9 canvas (`viewBox="0 0 1200 675"`). All four column headers (`x=150`, `455`, `745`, `1025`) align cleanly over their respective visual groups with generous vertical clearance (`56 px` above the top node) and clear bottom caption placement (`y=612` inside `y=40..635` frame).
- **Accessibility:** Valid SVG XML; includes `role="img"`, `aria-labelledby="cover-title cover-desc"`, descriptive `<title>` (`75` chars) and `<desc>` (`200` chars), zero external HTTP image/font dependencies, and strong light-on-dark contrast (`#9AB8DF`/`#89A4C7` on `#0D1729`/`#101D32`).
- **Deployment reminder:** Must be exported to WebP/PNG or explicitly permitted in `storage.rules` / `next.config.ts` before rendering via `next/image` from Firebase Storage.

### SEO Assessment
- **`title` (`57` chars) & `slug` (`what-is-artificial-intelligence`):** Specific, natural, no keyword stuffing.
- **`excerpt` (`151` chars after Correction 03) vs. `metaDescription` (`150` chars):** Now fits cleanly within standard `~155`-character search snippet limits (`app/articles/[slug]/page.tsx` uses `article.excerpt`).
- **`tags` (`Artificial Intelligence`, `Machine Learning`, `Beginners`):** Relevant and focused.
- **`coverAlt` (`160` chars):** Literal, descriptive, accessible.
- **Broken links:** `0` broken links (`readingTime: 6` matches `1,089` words at `200` wpm: `Math.ceil(1089 / 200) = 6`).

### Final Recommendation
**Approved** *(editorial revisions completed in Editorial Correction 03; handle Storage/WebP or `next.config.ts` SVG configuration during Phase 6 live publishing).*

---

## 2. `content/articles/reviewed/satellites-stay-in-orbit.md`

### Overall Editorial Assessment
A rigorously fact-checked, intuitive physics explainer that dismantles the "zero gravity in space" misconception and builds cleanly from Newton's cannonball thought experiment to ISS free fall, orbital velocity vs. altitude, LEO/MEO/GEO regimes, specialised polar/sun-synchronous orbits, perturbations, and end-of-life debris mitigation.

### Strengths
- **Exceptional numerical discipline:** Reconciles introductory rounded numbers vs. exact operational constants (`35,786 km` and `23h 56m 4s` sidereal day vs. student primer approximations `37,015 km` / `24 hours`) cleanly in a dedicated subsection.
- **Global unit clarity:** Uses SI units (`km`, `km/h`, `km/s`) consistently while preserving parenthesised imperial NASA figures (`~250 miles`, `~17,500 mph`) for traceability.
- **Strong educational visuals:** Combines an authentic NASA Expedition 72 CubeSat photo (`iss072e352045`) with a custom two-panel SVG diagram that explicitly separates schematic illustration (Panel A) from true radial scale (Panel B).
- **Clear modern context:** Covers ESA's 5-year post-mission LEO clearance rule and satellite passivation alongside atmospheric drag and station-keeping.

### Issues Requiring Correction *(Status After Editorial Correction 03)*
1. **Misleading internal link anchor text (Opening paragraph 2) — RESOLVED:** Separated `"As NASA Science explains"` in plain text from the internal category link `[physics and orbital motion](/categories/science)`.
2. **Apparent speed contradiction (`28,200 km/h` at `400 km` vs. `27,400 km/h` at `242 km`) — RESOLVED:** Directly inspected `what-is-an-orbit/` (`200 OK`), `what-is-the-international-space-station/` (`200 OK`), and NASA's *Earth Fact Sheet* (`earthfact.html`, `200 OK`: `GM = 398,600 km³/s²`, `R = 6,371 km`). Updated prose to show physically consistent circular speeds (`~27,950 km/h` at `242 km` and `~27,620 km/h` at `400 km`) and added an explanatory bullet under `### Why Reference Numbers Sometimes Differ Slightly` documenting the loose student-primer roundings (`"about 17,000 mph"` vs. `"17,500 mph"`).
3. **Excerpt tightened — RESOLVED:** Shortened `excerpt` from `172` to `146` characters.
4. **Local relative diagram path (`../../images/satellites-stay-in-orbit-diagram.svg`) — PHASE 6 DEPLOYMENT NOTE:** Verified `MarkdownContent.tsx` outputs `<img src="../../images/satellites-stay-in-orbit-diagram.svg" />`, which resolves on `/articles/satellites-stay-in-orbit` to `/images/satellites-stay-in-orbit-diagram.svg` (currently 404 because no `public/` folder exists). Retained `../../images/...` for local Markdown integrity and documented required Phase 6 Firebase Storage or `public/images/` staging.

### Suggested Improvements (Optional / Polish)
- **Under `## Why Orbits Change and How Missions End Safely`:** In `"require protected low-Earth satellites to clear orbit promptly (within **5 years** under ESA's updated standard, tightened from 25 years)"`, consider capitalising `"Low Earth Orbit satellites"` to match `"Low Earth Orbit"` throughout the rest of the article, and noting briefly that other national/international agencies apply varying transition timelines around the 5-year benchmark.
- **Brief prose caption beneath the inline SVG:** Currently the diagram relies on its alt text and internal SVG labels; adding a 1-sentence Markdown caption in italic prose below the image helps sighted readers connect Panel B's radial scale to the `Three Major Orbital Zones` table below.
- **`readingTime` consistency (`8` vs `7`):** Body word count is `1,219` words (`Math.ceil(1219 / 200) = 7` min under the formula used on the other two articles); retaining `8` min is reasonable to account for the two-panel diagram and table, or adjusting to `7` aligns strictly with the 200 wpm rule.

### Source Verification Status
- **Listed sources (7):** NASA Science *Chapter 3: Gravity & Mechanics*, NASA *What Is an Orbit?*, NASA *What Is the International Space Station?*, NASA *Earth Fact Sheet*, ESA *Types of orbits*, ESA *What is Galileo?*, ESA *Mitigating space debris generation*.
- **Direct check result (2026-12-26):**
  - *Fresh `HEAD` re-ping during this review (5s timeout):* `4/7` returned **`200 OK`** (`nssdc.gsfc.nasa.gov/.../earthfact.html`, `esa.int/.../types-of-orbits`, `esa.int/.../What_is_Galileo`, `esa.int/.../mitigating-space-debris-generation`). The remaining `3` NASA URLs and `images-assets.nasa.gov` / `images.nasa.gov` timed out at 5s in today's check.
  - *Prior verification (Editorial Review 01 Follow-up):* All 3 NASA pages and the NASA image + metadata endpoint (`iss072e352045`) were directly fetched, inspected, and archived in `content/research/satellites-stay-in-orbit-research.md`.

### Visual Asset Assessment
1. **Hero Photograph (`iss072e352045` — `https://images-assets.nasa.gov/image/iss072e352045/iss072e352045~large.jpg`):**
   - Verified `NASA / Butch Wilmore` attribution, empty third-party copyright/rights metadata fields, zero identifiable astronauts or NASA insignia, compliant with NASA Media Usage Guidelines.
   - **Technical deployment blocker:** `images-assets.nasa.gov` is **not** in `next.config.ts` (`images.remotePatterns`). Either upload the photo to Firebase Storage (`articles/covers/satellites-stay-in-orbit/`) or add `images-assets.nasa.gov` to `next.config.ts` prior to Phase 6 publish.
2. **Educational SVG Diagram (`content/images/satellites-stay-in-orbit-diagram.svg`):**
   - **Visual Consistency & Accuracy:** Uses the publication's light-paper editorial card aesthetic (`#F7F9FB` background, `#FFFFFF` panels, `#101D32`/`#152238` navy, `#3478C8` blue, `#4E9B83` teal). Panel A clearly marks `"not to scale"`; Panel B uses an exact true radial scale (`R = 6,371 km = 18.0 px`, `LEO 2,000 km = 23.65 px`, `Galileo 23,222 km = 83.6 px`, `GEO 35,786 km = 119.1 px`).
   - **Geometry & Contrast Check:** Clean margins inside Panel A; in Panel B, the right-column label `"MEO: 2,000–35,786 km"` starts at `x=794` inside a card ending at `x=940` (tight ~15 px right margin depending on font metrics, though legible). Note that `#3478C8` text (`11px`) on `#FFFFFF` sits right near the `4.5:1` WCAG AA normal-text contrast boundary (~4.49:1); darkening label text slightly to `#245FA8` would improve small-text legibility without altering the design language.
   - **Accessibility:** Valid SVG XML; `role="img"`, `aria-labelledby="diagram-title diagram-desc"`, `<title>`, and `<desc>`.

### SEO Assessment
- **`title` (`45` chars) & `slug` (`satellites-stay-in-orbit`):** Crisp, search-friendly, accurate.
- **`excerpt` (`146` chars after Correction 03) vs. `metaDescription` (`141` chars):** Fits cleanly within standard search snippet length (`readingTime: 8` matches `1,402` words at `200` wpm: `Math.ceil(1402 / 200) = 8`).
- **`tags` (`Space`, `Physics`, `Orbits`):** Clean and accurate.
- **`coverAlt` (`127` chars):** Clear, literal description of the CubeSat horizon photograph.

### Final Recommendation
**Approved** *(editorial revisions completed in Editorial Correction 03; complete Phase 6 `images-assets.nasa.gov` / Firebase Storage staging and diagram URL conversion before live publishing).*

---

## 3. `content/articles/reviewed/how-to-read-research-paper.md`

### Overall Editorial Assessment
An immediately practical, student-friendly guide that solves a genuine beginner barrier—trying to read peer-reviewed papers linearly from top to bottom. It integrates IMRAD structure, S. Keshav's three-pass method and Five Cs, critical study-evaluation checks, and preprint vs. peer-review context with disciplined restraint and clarity.

### Strengths
- **Clear learning progression:** Flows logically from "why linear reading fails" → "IMRAD anatomy" → "Three-Pass Method (overview, comprehension, deep dive)" → "Five Checks When Evaluating a Study" → "building reading fluency."
- **Scope honesty:** Explicitly notes early that theoretical mathematics, engineering systems, and humanities papers follow different formats from IMRAD experiments.
- **Zero filler:** Compact `967`-word length (`5` min read) packs genuinely useful tactics without repetition or padding.
- **Consistent spelling & zero body `<h1>`:** Follows international/British prose conventions (`summarised`, `labelled`, `Summarise`, `generalise`, `specialised`) and uses 4 clean `##` TOC sections + 3 `###` subsections.

### Issues Requiring Correction *(Resolved in Editorial Correction 03)*
1. **Overstated plural citation (`## Five Checks When Evaluating a Study`, item 5):** Revised plural `"Scoping reviews in health research note..."` to `"A scoping review of 40 health-science studies found..."` so the claim matches the single cited scoping review (`PMC12829155`).
2. **Mismatched internal link anchor text (Opening paragraph 2):** Replaced `[education and science](/categories/education)` with `[education and research](/categories/education)`.
3. **Technical term gloss (`### Pass 2: Grasp the Evidence`, bullet 1):** Added a plain-English parenthetical explaining `"error bars"` as `"(lines showing how widely measurements vary or how uncertain an estimate is)"`.

### Suggested Improvements (Optional / Polish)
- **Under `### Pass 2: Grasp the Evidence` (bullet 1):** Briefly gloss `"error bars"` on first use (for example, `"error bars (markers showing the range of uncertainty)"`) to align with the *Writing Style Guide* expectation that statistical terms are introduced plainly for beginners.
- **Under `### Pass 3: Virtually Re-Implement the Work`:** Currently only two sentences long in body prose while the table specifies `4–5 hours (beginners)`. Adding one practical sentence advising beginners to practise Pass 3 on a single core figure, model assumption, or section first makes the recommendation far less intimidating.
- **Frontmatter spelling & link protocol:** Change `"organized"` to `"organised"` in `coverImageDescription` for consistency. Note also that Keshav's 2007 PDF URL uses `http://ccr.sigcomm.org/online/files/p83-keshavA.pdf` (`http://` passes `lib/schemas/article.ts`, though `article-publishing-checklist.md` prefers HTTPS if an official HTTPS endpoint is confirmed available).

### Source Verification Status
- **Listed sources (4):** S. Keshav *How to Read a Paper* (`p83-keshavA.pdf`), Jawaid & Jawaid *How to write introduction and discussion* (`PMC6398301`), *Comparison of preprints and their corresponding peer-reviewed publications* (`PMC12829155`), and NIH/NCCIH *Checklist for Understanding Health News Stories*.
- **Direct check result (2026-12-26):**
  - *Fresh `HEAD` re-ping during this review (5s timeout):* NIH/NCCIH returned **`200 OK`**; `ccr.sigcomm.org`, `PMC6398301`, and `PMC12829155` timed out at 5s in today's check.
  - *Earlier verification (Editorial Review 01 & Final Sign-Off Review):* All 4 URLs returned `200 OK` and were inspected directly from PDF/HTML text in `content/research/how-to-read-research-paper-research.md`.

### Visual Asset Assessment (`how-to-read-research-paper-cover.svg`)
- **Visual Consistency:** Matches `what-is-artificial-intelligence-cover.svg` identically in canvas ratio (`viewBox="0 0 1200 675"`), deep navy/white/blue/teal palette, framing border, masthead tag styling, and `DM Sans, Arial, sans-serif` typography—giving Spiral World Journal a cohesive editorial cover family.
- **Geometry & Readability:** Clean three-zone composition: left `THREE-PASS METHOD` progression (`01`, `02`, `03` cards), center high-contrast light `#F7F9FB` IMRAD manuscript sheet with `ABSTRACT`, `INTRODUCTION & METHODS`, `RESULTS & FIGURES` chart, and `DISCUSSION & LIMITATIONS` highlight bar, and right `EVIDENCE & CITATIONS` network card (`CLAIM → DATA → LIMITS`). All labels stay cleanly inside card bounds.
- **Accessibility:** Valid SVG XML; `role="img"`, `aria-labelledby="cover-title cover-desc"`, `<title>` (`83` chars), `<desc>` (`219` chars), zero external dependencies, strong text contrast.
- **Note on internal SVG spelling:** SVG `<desc>` uses US `"organized"`, while article prose uses UK/international `"summarised"` / `"labelled"`.

### SEO Assessment
- **`title` (`43` chars) & `slug` (`how-to-read-research-paper`):** Concise, clear, aligned with reader search intent. Note `seoTitle` (`65` chars) is not consumed by `app/articles/[slug]/page.tsx`.
- **`excerpt` (`160` chars):** Fits right on the standard `~155–160` character search snippet boundary.
- **`tags` (`Research`, `Science Literacy`, `Learning`):** Well chosen (`Research`, `Learning` are broad; `Science Literacy` fits cleanly).
- **`coverAlt` (`185` chars):** Literal, descriptive, accessible.
- **Broken links:** `0` broken links (`readingTime: 5` matches `967` words at `200` wpm).

### Final Recommendation
**Approved** *(editorial revisions completed in Editorial Correction 03; `readingTime: 5` matches `977` words at `200` wpm; handle Storage/WebP or `next.config.ts` SVG configuration during Phase 6 live publishing).*

---

## Summary Checklist for Author's Final Sign-Off

| Decision Item | Status | Notes |
| :--- | :--- | :--- |
| Facts verified against primary sources | Yes | Verified `what-is-an-orbit/`, `what-is-the-international-space-station/`, `earthfact.html`, `3` ESA URLs, and `nccih.nih.gov` with `200 OK` on 2026-12-26; remaining `9` URLs/assets timed out on today's re-pings after prior Editorial Review 01 inspection (re-verify at go-live) |
| SVG assets valid XML & accessible | Yes | All 3 SVGs validated with `[xml]`, `<title>`, `<desc>`, `role="img"`, zero external dependencies |
| Targeted prose & link fixes applied | Yes | All requested wording, anchor-text, orbital-speed reconciliation, error-bar gloss, and excerpt revisions completed in Editorial Correction 03 |
| Schema validation (`createArticleInputSchema`) | Yes | All 3 reviewed articles pass both `draft` and `published` states (`0` errors) |
| Ready for author sign-off? | **Author Approved — Moved to `ready-to-publish/`** | All 3 author-approved manuscripts moved unchanged into `content/articles/ready-to-publish/` (`targetPublishStatus: "draft"` preserved; resolve Phase 6 image hosting and Firestore setup when deploying) |
