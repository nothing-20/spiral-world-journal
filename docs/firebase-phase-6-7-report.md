# Spiral World Journal — Phase 6.7 Storage Upload & Manuscript Integration Report

**Date:** 2026-12-26  
**Firebase Project:** `spiral-world-journal-prod`  
**Status:** All four prepared `.webp` media assets are uploaded and verified in Firebase Storage, and the three manuscripts in `content/articles/ready-to-publish/` now point to the uploaded production paths (`targetPublishStatus: "draft"` preserved).

---

## 1. Uploaded Assets & Verification Results

Using `lib/firebase/admin.ts` (`getAdminStorage()`), `lib/firebase/storage.ts` (`buildArticleCoverPath()`, `buildArticleContentPath()`, `imageUploadMetaSchema`), and `lib/firebase/mappers.ts` (`resolveStorageMediaUrl()`):

1. Confirmed `projectId === "spiral-world-journal-prod"`.
2. Verified none of the 4 objects existed remotely (`existsRemote: false`) prior to upload so zero existing objects were overwritten.
3. Validated WebP MIME type and file size (`<= 5 MB`) with `sharp` and `imageUploadMetaSchema`, then uploaded with `contentType: "image/webp"`, `cacheControl: "public, max-age=31536000, immutable"`, and object credit/slug metadata.

| Source File (`content/images/prepared/`) | Uploaded Storage Path | Local / Remote Size (Match) | Content Type | Public URL Check (`resolveStorageMediaUrl`, token-free) | Custom Metadata Credit |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `what-is-artificial-intelligence-cover.webp` | `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.webp` | `81,856` bytes (`true`) | `image/webp` | **HTTP `200`** (`image/webp`) | `Original Spiral World Journal illustration` |
| `how-to-read-research-paper-cover.webp` | `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.webp` | `65,834` bytes (`true`) | `image/webp` | **HTTP `200`** (`image/webp`) | `Original Spiral World Journal illustration` |
| `satellites-stay-in-orbit-cover.webp` | `articles/covers/satellites-stay-in-orbit/satellites-stay-in-orbit-cover.webp` | `135,150` bytes (`true`) | `image/webp` | **HTTP `200`** (`image/webp`) | `NASA / Butch Wilmore (NASA ID: iss072e352045, Dec. 9, 2024)` |
| `satellites-stay-in-orbit-diagram.webp` | `articles/content/satellites-stay-in-orbit/satellites-stay-in-orbit-diagram.webp` | `124,484` bytes (`true`) | `image/webp` | **HTTP `200`** (`image/webp`) | `Original Spiral World Journal diagram (NASA & ESA reference data)` |

---

## 2. Manuscript Modifications (`content/articles/ready-to-publish/`)

Only image path fields were updated; all body copy, references, `imageCredit`, `coverAlt`, and `targetPublishStatus: "draft"` remain unchanged:

- **`what-is-artificial-intelligence.md`:**
  - `coverImage`: updated `.svg` → `articles/covers/what-is-artificial-intelligence/what-is-artificial-intelligence-cover.webp`
- **`how-to-read-research-paper.md`:**
  - `coverImage`: updated `.svg` → `articles/covers/how-to-read-research-paper/how-to-read-research-paper-cover.webp`
- **`satellites-stay-in-orbit.md`:**
  - `coverImage`: updated NASA remote URL → `articles/covers/satellites-stay-in-orbit/satellites-stay-in-orbit-cover.webp`
  - Inline diagram Markdown path: updated `../../images/satellites-stay-in-orbit-diagram.svg` → public Firebase Storage URL (`https://firebasestorage.googleapis.com/v0/b/spiral-world-journal-prod.firebasestorage.app/o/articles%2Fcontent%2Fsatellites-stay-in-orbit%2Fsatellites-stay-in-orbit-diagram.webp?alt=media`) so `MarkdownContent.tsx` renders it directly without 404 or secret tokens.

---

## 3. Schema, Asset & Build Validation Results

- **Zod `createArticleInputSchema` (Draft & Published simulations):**
  - `what-is-artificial-intelligence.md`: `draftValid: true`, `pubValid: true`
  - `how-to-read-research-paper.md`: `draftValid: true`, `pubValid: true`
  - `satellites-stay-in-orbit.md`: `draftValid: true`, `pubValid: true` (`diagHttpStatus: 200`, `image/webp`)
- **Asset & Database Safety:**
  - All 3 original SVGs, downloaded NASA JPEG (`iss072e352045-original.jpg`), and all 4 prepared WebPs remain preserved locally (`true`).
  - Firestore `articles` collection remains empty (`0` documents); no Auth users, `adminUsers`, rules, or indexes were modified.
- **Static & Build Checks (`spiral-world-journal/`):**
  - `npm run lint`: **PASS** (`0` errors)
  - `npx tsc --noEmit`: **PASS** (`0` errors)
  - `npm run build`: **PASS** (`1863ms`, `19/19` static routes generated cleanly)

---

## 4. Remaining Steps / Notes

- **Unresolved Technical / Next Steps:** No errors or blockers remain for media hosting; articles are staged in `content/articles/ready-to-publish/` awaiting the dedicated Firestore import/publishing phase (`createArticleWithSlugReservation` + publication verification).
- *(Minor documentation follow-up later)* If desired, update `docs/first-publication-asset-manifest.md` after article import to record the final uploaded status.
