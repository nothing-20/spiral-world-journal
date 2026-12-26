# Spiral World Journal — Editorial Workflow

This workflow defines the end-to-end editorial process for articles published on **Spiral World Journal** (`https://blog.spiralworld.in`). Every article moves through eight explicit stages before publication.

## Pipeline Overview

```text
Idea → Research → Outline → First Draft → Fact-check → Editing → Final Review → Ready to Publish
```

---

## Stage-by-Stage Responsibilities & Exit Criteria

### 1. Idea
- **Goal:** Propose a topic that helps readers genuinely understand an important concept in **Technology & Innovation**, **Science & Discovery**, or **Education & Knowledge**.
- **Checks:**
  - Fits one of the three core categories (`Technology`, `Science`, `Education`).
  - Answers a real question learners, students, or curious readers ask.
  - Does not duplicate an existing published or scheduled article.
- **Artifact:** Entry added to `docs/editorial/content-calendar.md`.

### 2. Research
- **Goal:** Gather authoritative primary and secondary sources before writing prose.
- **Checks:**
  - Follow `docs/editorial/research-and-fact-checking.md`.
  - Log source titles, publishers, exact URLs, access dates, and key verified facts in `content/research/<slug>-research.md`.
  - Distinguish established consensus from open questions or speculation.
- **Exit Criterion:** Core concepts, definitions, and claims are backed by real, inspected sources.

### 3. Outline
- **Goal:** Design a logical, reader-first structure before drafting full paragraphs.
- **Checks:**
  - Copy `content/templates/article-template.md` to `content/articles/drafts/<slug>.md`.
  - Draft clear `##` (H2) section headings that tell the story on their own in the sticky "In This Article" table of contents.
  - Identify where concrete examples, comparison tables, or diagrams will clarify abstract points.
- **Exit Criterion:** Outline reviewed for logical progression (motivation → fundamentals → mechanism → limits → next steps).

### 4. First Draft
- **Goal:** Write the complete Markdown article in clear, accessible English.
- **Checks:**
  - Follow `docs/editorial/writing-style-guide.md`.
  - Define technical terms on first appearance.
  - Keep `#` (H1) out of the body; use `##` and `###`.
  - Populate frontmatter (`title`, `slug`, `excerpt`, `categoryId`, `tags`, `seoTitle`, `metaDescription`, `coverImageDescription`, `coverAlt`, `references`).
- **Location:** `content/articles/drafts/<slug>.md` (`editorialStatus: "draft"`).

### 5. Fact-check
- **Goal:** Independently verify every factual claim, number, date, technical behavior, and reference link.
- **Checks:**
  - Verify every URL resolves and supports the exact claim attributed to it.
  - Confirm no statistics, quotes, paper titles, or examples were invented or remembered inaccurately.
  - Check that limitations and uncertainties are stated plainly.
- **Location:** Remains in `content/articles/drafts/<slug>.md` until all factual checks pass, then `editorialStatus: "fact-check"` → `"editing"`.

### 6. Editing
- **Goal:** Improve clarity, structure, flow, readability, and adherence to style.
- **Checks:**
  - Tighten wordy paragraphs, remove unnecessary jargon, and verify examples actually clarify the concept.
  - Check formatting of lists, blockquotes, code blocks, and Markdown tables.
  - Confirm metadata (`excerpt`, `seoTitle`, `metaDescription`) accurately reflects the final text without clickbait or keyword stuffing.
- **Location:** Move file to `content/articles/reviewed/<slug>.md` (`editorialStatus: "reviewed"`).

### 7. Final Review
- **Goal:** Perform human sign-off on editorial quality, accessibility, visual assets, and policy compliance.
- **Checks:**
  - Complete every item in `docs/editorial/article-publishing-checklist.md`.
  - Confirm cover image license/credit (`imageCredit`) and descriptive `coverAlt`.
  - Verify human review sign-off (`lastReviewedBy`, `lastReviewedDate`), including when AI tools assisted with outlining or drafting.

### 8. Ready to Publish
- **Goal:** Stage the verified, publication-ready article for entry into Firestore via the future editorial publishing workflow.
- **Location:** Move file to `content/articles/ready-to-publish/<slug>.md` (`editorialStatus: "ready-to-publish"`).
- **Note:** Moving a file to `ready-to-publish/` does **not** publish it automatically; publication occurs only when explicitly entered and set to `status: "published"` in Firestore.

---

## Responsible AI Assistance Rule

AI tools may assist writers with brainstorming outlines, checking readability, or organising research notes, but they **never** replace human verification. Every claim, citation, quotation, and final sentence must be verified and approved by a human editor before moving to `reviewed/` or `ready-to-publish/`.

## Post-Publication Revisions & Corrections

If an error is reported or a technical explanation becomes outdated after publication, follow `/corrections-policy`: verify the issue against primary sources, update the article transparently, and add a correction or review note when the change affects substantive meaning.
