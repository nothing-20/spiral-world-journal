# Spiral World Journal — First Publication Asset Manifest

**Updated:** 2026-12-26 (Phase 6.6 Media Preparation Complete)  
**Firebase Project:** `spiral-world-journal-prod`  
**Security Rule Compliance:** `storage.rules` enforces `image/(jpeg|png|webp|avif)`, maximum `5 MB`, and verified-admin writes. Existing security rules were not weakened.

---

## 1. Preserved Source Assets (Untouched Originals)

| Source Asset | Local Path | Format & Size / Dimensions | Attribution / Source Documentation |
| :--- | :--- | :--- | :--- |
| **AI Cover Master (SVG)** | `content/images/what-is-artificial-intelligence-cover.svg` | SVG (`11,245` bytes · `1200×675`) | `"Original Spiral World Journal illustration"` (`0` external dependencies) |
| **Research Paper Cover Master (SVG)** | `content/images/how-to-read-research-paper-cover.svg` | SVG (`11,634` bytes · `1200×675`) | `"Original Spiral World Journal illustration"` (`0` external dependencies) |
| **Satellites NASA Photo Master (JPEG)** | `content/images/iss072e352045-original.jpg` | JPEG (`182,625` bytes · `1920×1280`, 3:2) | `"NASA / Butch Wilmore (NASA ID: iss072e352045, Dec. 9, 2024) — https://images.nasa.gov/details/iss072e352045"` (verified via `images-api.nasa.gov/metadata/iss072e352045`: empty `SecondaryCreator`, `Copyright: null`, `XMPRights: null`; compliant with `https://www.nasa.gov/nasa-brand-center/images-and-media/` for educational use with acknowledgment) |
| **Satellites Diagram Master (SVG)** | `content/images/satellites-stay-in-orbit-diagram.svg` | SVG (`8,298` bytes · `960×500`) | Original Spiral World Journal diagram citing NASA Earth Fact Sheet (`R = 6,371 km`) & ESA (`0` external dependencies) |

---

## 2. Prepared Production WebP Assets (Staged Locally in `content/images/prepared/`)

| Asset | Local Prepared File | Format & Size | Dimensions & Ratio | Target Firebase Storage Path (`lib/firebase/storage.ts`) | Credit & Alt Status |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **AI Cover** | `content/images/prepared/what-is-artificial-intelligence-cover.webp` | `image/webp` (`81,856` bytes / `79.9 KiB`) | `1600×900` (`16:9`) | `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.webp` | `"Original Spiral World Journal illustration"` · `coverAlt` (`160` chars) verified |
| **Research Paper Cover** | `content/images/prepared/how-to-read-research-paper-cover.webp` | `image/webp` (`65,834` bytes / `64.3 KiB`) | `1600×900` (`16:9`) | `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.webp` | `"Original Spiral World Journal illustration"` · `coverAlt` (`185` chars) verified |
| **Satellites NASA Cover** | `content/images/prepared/satellites-stay-in-orbit-cover.webp` | `image/webp` (`135,150` bytes / `132.0 KiB`) | `1920×1080` (`16:9`, vertical crop `top=120` preserving ISS deployer, CubeSats, and Earth horizon) | `articles/covers/satellites-stay-in-orbit/satellites-stay-in-orbit-cover.webp` | `"NASA / Butch Wilmore (NASA ID: iss072e352045, Dec. 9, 2024) — https://images.nasa.gov/details/iss072e352045"` · `coverAlt` (`127` chars) verified |
| **Satellites Inline Diagram** | `content/images/prepared/satellites-stay-in-orbit-diagram.webp` | `image/webp` (`124,484` bytes / `121.6 KiB`) | `1920×1000` (`1.92:1`, 2x native `960×500`) | `articles/content/satellites-stay-in-orbit/satellites-stay-in-orbit-diagram.webp` | Inline educational diagram (`227`-char `alt` text verified; zero label clipping) |
| **Visual Contact Sheet** | `content/images/prepared/first-publication-contact-sheet.webp` | `image/webp` (`2000×1340`) | Visual preview only (not for upload) | N/A (local author inspection preview) | N/A |

> **Path convention alignment (`lib/firebase/storage.ts` & `lib/schemas/article.ts`):** `buildArticleCoverPath(slug, filename)` and `buildArticleContentPath(slug, filename)` nest objects under `articles/covers/{slug}/{filename}` and `articles/content/{slug}/{filename}` (as documented in `docs/firebase-architecture.md` and matching the existing `.svg` paths in the AI and Research Paper frontmatter). `lib/schemas/article.ts` accepts both `{slug}/{filename}` and flat `{slug}.webp` under `articles/covers/`, so keeping `{slug}/{filename}` aligns across every existing helper.

---

## 3. Pre-Publish Manuscript Path Updates (Pending Author Approval)

Per Phase 6.6 restrictions, manuscripts in `content/articles/ready-to-publish/` were **not modified**. Before or during Phase 6.7 upload/import, request author approval to update:

1. `what-is-artificial-intelligence.md`: `coverImage` `.svg` → `.webp` (`articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.webp`).
2. `how-to-read-research-paper.md`: `coverImage` `.svg` → `.webp` (`articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.webp`).
3. `satellites-stay-in-orbit.md`:
   - `coverImage`: `https://images-assets.nasa.gov/...` → `articles/covers/satellites-stay-in-orbit/satellites-stay-in-orbit-cover.webp`
   - Inline diagram `../../images/satellites-stay-in-orbit-diagram.svg` → resolved Firebase Storage URL for `articles/content/satellites-stay-in-orbit/satellites-stay-in-orbit-diagram.webp`.
