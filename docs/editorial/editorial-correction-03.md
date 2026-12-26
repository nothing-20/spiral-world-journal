# Spiral World Journal — Editorial Correction 03 Report

**Date:** 2026-12-26  
**Scope:** Implementation of all minor editorial revisions identified in `docs/editorial/human-review-01.md` across the three reviewed flagship articles in `content/articles/reviewed/`.  
**Files Modified:**
1. `content/articles/reviewed/what-is-artificial-intelligence.md`
2. `content/articles/reviewed/satellites-stay-in-orbit.md`
3. `content/articles/reviewed/how-to-read-research-paper.md`
4. `docs/editorial/human-review-01.md`

**File Created:**
- `docs/editorial/editorial-correction-03.md`

**Strict Boundary Compliance:** No original drafts in `content/articles/drafts/`, no files in `ready-to-publish/`, and no files in `app/`, `components/`, `lib/`, Firebase rules, or dependencies were modified or deployed.

---

## 1. Corrections Applied by Article

### A. `content/articles/reviewed/what-is-artificial-intelligence.md`

1. **Category Link Accuracy (`Opening paragraph 1`):**
   - *Previous:* `"In reality, AI is a broad branch of [computer science](/categories/technology) encompassing many mathematical, statistical, and engineering techniques."`
   - *Updated:* `"In reality, AI is a broad field of [modern technology](/categories/technology) combining computer science, mathematics, statistics, and engineering."`
   - *Reason:* Aligns anchor text directly with `/categories/technology` (*Technology & Innovation*) rather than *Computer Science* (covered under *Education & Knowledge*).
2. **Removed Provisional Guide Phrasing (`### 2. Machine Learning, Neural Networks, and Foundation Models`):**
   - *Previous:* `"...powering modern **foundation models** (large pre-trained systems, including large language models planned for a future Technology guide, that can be adapted across many tasks)."`
   - *Updated:* `"...powering modern **foundation models** (large pre-trained systems, including large language models, that can be adapted across many tasks)."`
3. **Removed Upcoming Guide Promise (`## What to Learn Next`, item 3):**
   - *Previous:* `"3. **Language models in detail (upcoming guide):** An upcoming Technology guide will examine how tokens, transformer attention, and probability-based decoding operate in large language models."`
   - *Updated:* `"3. **Language models in detail:** Study how tokens, transformer attention mechanisms, and probability-based decoding allow large language models to generate text."`
4. **Search Metadata Excerpt Tightened (`excerpt` frontmatter):**
   - Inspection of `app/articles/[slug]/page.tsx` confirmed `generateMetadata` outputs `article.excerpt` (not `metaDescription`) for `<meta name="description">`, Open Graph, and Twitter descriptions.
   - *Previous (`163` chars):* `"Understand what artificial intelligence means, how rule-based and machine learning systems work, where AI appears in daily life, and what its real limitations are."`
   - *Updated (`151` chars):* `"Understand what artificial intelligence means, how rule-based and machine learning systems work, where AI is used daily, and its real technical limits."`
5. **Metadata Consistency (`coverImageDescription` & `lastReviewedBy`):**
   - Aligned `"organized"` → `"organised"` and updated `lastReviewedBy` to `"Spiral World Journal Editorial Correction 03"`.

---

### B. `content/articles/reviewed/satellites-stay-in-orbit.md`

1. **Separated NASA Attribution from Internal Category Link (`Opening paragraph 2`):**
   - *Previous:* `"As [NASA Science](/categories/science) explains, gravity is still very much present in orbit—it provides the inward pull required to bend a spacecraft's path into a closed loop. Satellites do not escape gravity; they use high sideways speed to turn falling into a continuous orbit around the planet."`
   - *Updated:* `"As NASA Science explains, gravity is still very much present in orbit—it provides the inward pull required to bend a spacecraft's path into a closed loop. Rather than escaping gravity, satellites rely on [physics and orbital motion](/categories/science)—balancing downward pull with high sideways speed to fall continuously around the planet."`
2. **Orbital Speed Consistency Investigation & Remediation:**
   - **Verified source texts (`200 OK` fetched directly on 2026-12-26):**
     - `what-is-an-orbit/` states verbatim: *"At an altitude of 150 miles (242 kilometers) above Earth, orbital velocity is about 17,000 miles per hour."* (`~27,400 km/h`).
     - `what-is-the-international-space-station/` states verbatim: *"It orbits Earth at an average altitude of approximately 250 miles. It travels at 17,500 mph. This means it orbits Earth every 90 minutes."* (`~28,200 km/h`).
     - NASA *Earth Fact Sheet* (`earthfact.html`) provides `GM = 0.39860 × 10⁶ km³/s²` (`398,600 km³/s²`) and volumetric mean radius `R = 6,371.000 km`.
   - **Verified circular orbital calculation ($v = \sqrt{GM / (R + h)}$):**
     - At `h = 242 km`: `7.764 km/s` = **`~27,949 km/h`** (`~17,367 mph`).
     - At `h = 400 km`: `7.673 km/s` = **`~27,621 km/h`** (`~17,163 mph`).
     - At `h = 35,786 km` (GEO): `3.075 km/s` = **`~11,070 km/h`** (`~6,878 mph`).
   - **Conclusion:** Circular orbital speed decreases monotonically with altitude (`~27,950 km/h` at `242 km` vs. `~27,620 km/h` at `400 km`). The apparent reversal (`27,400` vs. `28,200 km/h`) stemmed directly from loose, differently rounded approximations in NASA's two separate student primers (`"about 17,000 mph"` vs. `"17,500 mph"`).
   - **Updated sections:** `### Why Astronauts Float Inside the Space Station`, `## Orbital Speed and Why Altitude Matters`, and `### Why Reference Numbers Sometimes Differ Slightly` now present the physically consistent *Earth Fact Sheet* velocities (`~27,950 km/h` at `242 km`, `~27,620 km/h` at `400 km`) while explicitly noting and reconciling the rounded student-primer numbers.
3. **Inline SVG Diagram Path Assessment (`../../images/satellites-stay-in-orbit-diagram.svg`):**
   - **Markdown preview resolution:** Verified on disk relative to `content/articles/reviewed/satellites-stay-in-orbit.md` (`exists: true`).
   - **Publishing renderer behaviour (`components/MarkdownContent.tsx` + `app/articles/[slug]/page.tsx`):** `MarkdownContent` renders Markdown `![...](src)` via `defaultUrlTransform(src)` into a standard `<img src={safeSrc} ... />`. At runtime on `/articles/satellites-stay-in-orbit`, `../../images/satellites-stay-in-orbit-diagram.svg` resolves in browsers to `https://blog.spiralworld.in/images/satellites-stay-in-orbit-diagram.svg`. However, because **no `public/` directory exists** in the project and Firebase Storage assets use `https://firebasestorage.googleapis.com/...` URLs, `../../images/...` is kept intact for local repo integrity now and **must be converted during Phase 6 live import** (either upload `satellites-stay-in-orbit-diagram.svg` to Firebase Storage at `articles/content/satellites-stay-in-orbit/satellites-stay-in-orbit-diagram.svg` and substitute its `https://firebasestorage.googleapis.com/...` URL, or place it in `public/images/` and use `/images/satellites-stay-in-orbit-diagram.svg`).
4. **Search Metadata Excerpt Tightened (`excerpt` frontmatter):**
   - *Previous (`172` chars):* `"Explore the balance between gravity and sideways speed that keeps satellites continually falling around Earth—and why different missions choose different orbital altitudes."`
   - *Updated (`146` chars):* `"Explore how gravity and sideways speed keep satellites continually falling around Earth—and how orbital altitude governs speed and mission design."`

---

### C. `content/articles/reviewed/how-to-read-research-paper.md`

1. **Category Link Accuracy (`Opening paragraph 2`):**
   - *Previous:* `"...experienced students and researchers in [education and science](/categories/education) use a structured, multi-pass approach..."`
   - *Updated:* `"...experienced learners across [education and research](/categories/education) use a structured, multi-pass approach..."`
2. **Plain-English Gloss for Technical Term (`### Pass 2: Grasp the Evidence`, bullet 1):**
   - *Previous:* `"...whether axes are clearly labelled, units make sense, and error bars or uncertainty ranges support the claimed conclusions."`
   - *Updated:* `"...whether axes are clearly labelled, units make sense, and error bars (lines showing how widely measurements vary or how uncertain an estimate is) support the claimed conclusions."`
3. **Accurate Citation Scope (`## Five Checks When Evaluating a Study`, item 5):**
   - *Previous:* `"Scoping reviews in health research note that while core findings often stay consistent, peer-reviewed versions show stronger transparency on details such as funding disclosures and conflicts of interest—and also remind readers to check who funded a study."`
   - *Updated:* `"A scoping review of 40 health-science studies found that while core findings often remained broadly consistent, peer-reviewed versions showed stronger reporting transparency on funding disclosures and conflicts of interest—reminding readers to verify both review status and who funded a study."`

---

## 2. Source Verification Results (Executed 2026-12-26)

Live HTTP/HTTPS checks run during the Editorial Human Review 01 and Correction 03 passes observed:
- **Verified `200 OK` during this session:**
  - `https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-an-orbit/` (`200 GET`, text inspected verbatim)
  - `https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-the-international-space-station/` (`200 GET`, text inspected verbatim)
  - `https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html` (`200 HEAD` & `200 GET`, constants inspected verbatim)
  - `https://www.esa.int/articles/about-us/directorates/space-transportation/types-of-orbits` (`200 HEAD`)
  - `https://www.esa.int/Applications/Navigation/Galileo/What_is_Galileo` (`200 HEAD`)
  - `https://www.esa.int/articles/mitigating-space-debris-generation` (`200 HEAD`)
  - `https://www.nccih.nih.gov/health/know-science/facts-health-news-stories/checklist-for-understanding-health-news-stories` (`200 HEAD`)
- **Timed out during today's re-checks (status not re-verified today; previously inspected in Editorial Review 01 / Final Sign-Off Review):**
  - `https://nvlpubs.nist.gov/nistpubs/ai/nist.ai.100-1.pdf` (`ERR` timeout)
  - `https://hai.stanford.edu/assets/files/2023-03/AI-Key-Terms-Glossary-Definition.pdf` (`ERR` timeout)
  - `https://plato.stanford.edu/entries/epistemology-ai/` (`ERR` timeout)
  - `https://science.nasa.gov/learn/basics-of-space-flight/chapter3-4/` (`ERR` timeout)
  - `https://images-assets.nasa.gov/image/iss072e352045/iss072e352045~large.jpg` (`ERR` timeout)
  - `https://images.nasa.gov/details/iss072e352045` (`ERR` timeout)
  - `http://ccr.sigcomm.org/online/files/p83-keshavA.pdf` (`ERR` timeout)
  - `https://pmc.ncbi.nlm.nih.gov/articles/PMC6398301/` (`ERR` timeout)
  - `https://pmc.ncbi.nlm.nih.gov/articles/PMC12829155/` (`ERR` timeout)

---

## 3. Technical Validation Summary (After All Edits)

Executed against transpiled `lib/schemas/article.ts` (`createArticleInputSchema`), `lib/categories.ts`, and PowerShell `[xml]`:

| Metric / Check | `what-is-artificial-intelligence.md` | `satellites-stay-in-orbit.md` | `how-to-read-research-paper.md` |
| :--- | :---: | :---: | :---: |
| `title` length (`3–180`) | `57` chars | `45` chars | `43` chars |
| `excerpt` length (`10–400`) | `151` chars | `146` chars | `160` chars |
| Word count (`bodyMarkdown`) | `1,089` words (`7,854` chars) | `1,402` words (`9,303` chars) | `977` words (`6,496` chars) |
| `readingTime` vs. `Math.ceil(words / 200)` | `6` / `6` | `8` / `8` | `5` / `5` |
| Body `<h1>` count | `0` | `0` | `0` |
| Internal link verification | `/categories/technology` (`true`) | `/categories/science` (`true`) | `/categories/education` (`true`) |
| Local SVG asset check | `what-is-artificial-intelligence-cover.svg` (`exists`, valid XML, `0` extRefs) | `satellites-stay-in-orbit-diagram.svg` (`exists`, valid XML, `0` extRefs) | `how-to-read-research-paper-cover.svg` (`exists`, valid XML, `0` extRefs) |
| `createArticleInputSchema` (`draft`) | **PASS** (`0` issues) | **PASS** (`0` issues) | **PASS** (`0` issues) |
| `createArticleInputSchema` (`published`) | **PASS** (`0` issues) | **PASS** (`0` issues) | **PASS** (`0` issues) |

---

## 4. Remaining Technical Pre-Publish Tasks (Phase 6 Deployment)

1. **SVG Cover Delivery & `storage.rules` / `next.config.ts`:** `storage.rules` restricts client uploads to JPEG/PNG/WebP/AVIF and `next.config.ts` does not enable `dangerouslyAllowSVG`. Export WebP/PNG copies of the two SVG covers (or serve from `public/images/` / configure SVG support) before publishing.
2. **NASA Hostname & Diagram Staging (`satellites-stay-in-orbit.md`):** Add `images-assets.nasa.gov` to `next.config.ts` (or upload `iss072e352045~large.jpg` to Firebase Storage), and stage `satellites-stay-in-orbit-diagram.svg` in Firebase Storage or `public/images/` so its live URL resolves without 404.
3. **Final Network Re-Check Before Go-Live:** Re-ping the 9 URLs that timed out on today's 5s–15s checks prior to final publishing.
