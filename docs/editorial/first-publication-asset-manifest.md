# Spiral World Journal — First Publication Asset Manifest

*(Canonical copy maintained at `docs/first-publication-asset-manifest.md`.)*

**Updated:** 2026-12-26 (Phase 6.6 Media Preparation Complete)  
**Firebase Project:** `spiral-world-journal-prod`  
**Security Rule Compliance:** `storage.rules` enforces `image/(jpeg|png|webp|avif)`, maximum `5 MB`, and verified-admin writes. Existing security rules were not weakened.

---

## 1. Preserved Source Assets

- `content/images/what-is-artificial-intelligence-cover.svg` (`11,245` bytes, `1200×675`)
- `content/images/how-to-read-research-paper-cover.svg` (`11,634` bytes, `1200×675`)
- `content/images/iss072e352045-original.jpg` (`182,625` bytes, `1920×1280`, NASA Expedition 72 `iss072e352045`)
- `content/images/satellites-stay-in-orbit-diagram.svg` (`8,298` bytes, `960×500`)

## 2. Prepared Firebase-Ready WebP Assets

| Article | Local Prepared Path | Target Firebase Storage Path | Dimensions & Size |
| :--- | :--- | :--- | :--- |
| `what-is-artificial-intelligence` Cover | `content/images/prepared/what-is-artificial-intelligence-cover.webp` | `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.webp` | `1600×900` (`16:9`) · `81,856` bytes |
| `how-to-read-research-paper` Cover | `content/images/prepared/how-to-read-research-paper-cover.webp` | `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.webp` | `1600×900` (`16:9`) · `65,834` bytes |
| `satellites-stay-in-orbit` Cover | `content/images/prepared/satellites-stay-in-orbit-cover.webp` | `articles/covers/satellites-stay-in-orbit/satellites-stay-in-orbit-cover.webp` | `1920×1080` (`16:9`) · `135,150` bytes |
| `satellites-stay-in-orbit` Diagram | `content/images/prepared/satellites-stay-in-orbit-diagram.webp` | `articles/content/satellites-stay-in-orbit/satellites-stay-in-orbit-diagram.webp` | `1920×1000` · `124,484` bytes |

Visual contact sheet generated at `content/images/prepared/first-publication-contact-sheet.webp`. Manuscripts in `content/articles/ready-to-publish/` await author approval for `.svg`/NASA → `.webp` path updates during Phase 6.7 upload/import.
