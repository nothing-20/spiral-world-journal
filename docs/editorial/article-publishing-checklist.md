# Spiral World Journal — Article Publishing Checklist

Complete every applicable item below before moving an article from `content/articles/reviewed/` to `content/articles/ready-to-publish/` or publishing in Firestore.

---

## 1. Editorial Quality & Clarity

- [ ] Topic clearly fits **Technology & Innovation**, **Science & Discovery**, or **Education & Knowledge**.
- [ ] Opening paragraphs immediately tell the reader what the article explains and why it matters.
- [ ] Writing is clear, calm, and free of hype, filler, or unexplained jargon.
- [ ] Technical terms are defined in plain English on first use.
- [ ] Abstract concepts are paired with concrete examples or helpful tables/diagrams.
- [ ] Tone and spelling follow `docs/editorial/writing-style-guide.md`.

## 2. Research, Fact-Checking & Policy Compliance

- [ ] Research brief exists at `content/research/<slug>-research.md`.
- [ ] Every factual claim, date, statistic, and technical statement is verified against Tier 1 or Tier 2 sources (`docs/editorial/research-and-fact-checking.md`).
- [ ] Zero fabricated references, statistics, quotes, or extrapolated findings.
- [ ] Established facts, scientific uncertainty, and editorial guidance/opinions are clearly distinguished.
- [ ] Human editorial review is complete (`lastReviewedBy` and `lastReviewedDate` recorded), including when AI tools assisted with outlining or drafting.
- [ ] Any future commercial/affiliate relationship (if applicable) is explicitly disclosed in line with `/affiliate-disclosure`.

## 3. Metadata & Schema Validation (`lib/schemas/article.ts`)

- [ ] `title` is clear, accurate, non-clickbait, and within `3–180` characters.
- [ ] `slug` uses lowercase letters, numbers, and single hyphens only (`^[a-z0-9]+(?:-[a-z0-9]+)*$`, `3–120` chars) and is unique.
- [ ] `excerpt` is compelling, accurate, and within `10–400` characters (`~120–160` ideal for snippets).
- [ ] `categoryId` is one of `"Technology"`, `"Science"`, or `"Education"`.
- [ ] `tags` contains `1–12` clean, consistent topic tags (reusing existing tags where appropriate to support `/tags/[tag]` and Related Articles).
- [ ] `authorId` references an existing document in `authors/`.
- [ ] `readingTime` is an accurate whole number of minutes (`1–120`).
- [ ] `status` is confirmed (`draft` while staging; `published` only with a valid `publishedAt` timestamp and `bodyMarkdown >= 100` chars).
- [ ] `references` entries each have a valid `title`, `publisher` (where applicable), and working `https://` URL.

## 4. Images, Licensing & Accessibility

- [ ] Cover image is original, Public Domain, CC-licensed, or properly licensed (never scraped without permission).
- [ ] `imageCredit` accurately records creator, source, and licence.
- [ ] `coverImage` format is JPEG, PNG, WebP, or AVIF (`<= 5 MB`) stored under `articles/covers/<slug>/...` or a valid approved HTTPS URL.
- [ ] `coverAlt` literally describes the image (`3–240` characters, no `"Image of..."` filler or keyword stuffing).
- [ ] Every inline image in Markdown includes meaningful `alt` text and verified source attribution.

## 5. Markdown Formatting, Links & Accessibility

- [ ] Body contains **no H1 (`#`)** headings; major sections use `##` (H2) and subsections use `###` (H3).
- [ ] `##` headings are concise and informative for the sticky **"In This Article"** table of contents.
- [ ] All internal links (`/categories/...`, `/tags/...`, `/articles/...`) and external reference URLs have been clicked and verified working (no 404s or broken anchors).
- [ ] Link anchor text is descriptive (no `"click here"` or raw bare URLs in prose).
- [ ] Markdown tables are concise, scannable, and free of excessive columns.
- [ ] Code blocks specify clean examples without accidental secrets, tokens, or personal data.

## 6. SEO & Discoverability

- [ ] Title and excerpt naturally express the topic without keyword stuffing.
- [ ] Cover image is valid so `summary_large_image` social previews render properly.
- [ ] Tags and category connect the article meaningfully to related guides on Spiral World Journal.
- [ ] After publishing (Phase 6+), verify live rendering on `/`, `/articles/<slug>`, `/categories/<category>`, `/archive`, `/sitemap.xml`, and `/feed.xml`.
