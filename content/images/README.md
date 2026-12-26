# Editorial Image Staging & Licensing Notes

Store local image briefs, attribution records, and pre-upload cover/figure assets here before uploading to Firebase Storage (`articles/covers/`, `articles/content/`, `authors/profiles/`).

## Rules

1. **Accepted formats:** JPEG, PNG, WebP, or AVIF (maximum 5 MB per file, enforced by `storage.rules`).
2. **Naming convention:** `<article-slug>-cover.<ext>` or `<article-slug>-fig-01.<ext>` (lowercase letters, numbers, hyphens only).
3. **Licensing:** Every image must have documented permission (original creation, Public Domain, CC0, CC-BY with attribution, or verified stock license). Record creator, source URL, and license string in the article's `imageCredit` field.
4. **Accessibility:** Every image must include a literal, concise `coverAlt` / `alt` description (3–240 characters).
