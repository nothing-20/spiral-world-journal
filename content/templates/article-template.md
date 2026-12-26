---
# ==============================================================================
# Spiral World Journal — Article Frontmatter & Editorial Template
# Aligns with lib/schemas/article.ts and Phase 2 Firestore content schema.
# ==============================================================================
title: "Replace with Clear, Accurate Article Title (3-180 chars)"
slug: "replace-with-lowercase-hyphenated-slug"
excerpt: "One or two crisp sentences summarising what the reader will learn and why it matters (10-400 chars)."
categoryId: "Technology" # Allowed values: "Technology" | "Science" | "Education"
tags:
  - "Primary Topic"
  - "Secondary Topic"
authorId: "editorial-team" # Reference ID in Firestore authors/ collection
authorName: "Spiral World Journal Editorial Team"

# SEO & Social Metadata
seoTitle: "Optional SEO Title Override (Keep ~50-60 chars when used)"
metaDescription: "Clear summary for search engines (aim for ~120-155 chars, no keyword stuffing)."

# Visual Asset Plan
coverImage: "" # Path under articles/covers/<slug>/<filename> or licensed HTTPS URL
coverAlt: "Concise, literal description of what the cover image shows (3-240 chars)"
coverImageDescription: "Editorial brief for choosing or commissioning the cover image (subject, mood, non-cliché visual)"
imageCredit: "Creator / Source / License details (e.g. NASA / Public Domain)"

# Editorial Tracking
editorialStatus: "draft" # Local stage: idea | research | outline | draft | fact-check | editing | reviewed | ready-to-publish
targetPublishStatus: "draft" # Target Firestore status: draft | published | archived
featured: false
readingTime: 8 # Estimated reading time in whole minutes (1-120)
lastReviewedBy: ""
lastReviewedDate: ""

# Verified Sources (minimum 1 authoritative source for factual articles; max 50)
references:
  - title: "Exact title of primary or authoritative source"
    publisher: "Organisation, journal, or institution"
    url: "https://example.org/authoritative-source"
    accessed: "YYYY-MM-DD"
    note: "Which specific claim or section this source supports"
---

<!--
  WRITING REMINDERS:
  - Do NOT add an H1 (#) inside the body; the page title renders as H1 automatically.
  - Start major sections with H2 (##) — these populate the sticky "In This Article" table of contents.
  - Use H3 (###) for subsections.
  - Explain technical terms on first use and illustrate abstract concepts with concrete examples.
  - Separate established facts from opinions, interpretations, and future predictions.
-->

Open with a clear, grounded introduction (2–3 short paragraphs) that answers what the topic is, why a curious reader should care, and what this guide will explain.

## Core Concept: What Is It and Why Does It Matter?

Explain the foundational idea in plain English before introducing formal terminology. When introducing a technical term, define it clearly in context.

### A Practical Example

Ground the concept in an everyday or relatable real-world scenario so readers can connect theory to practice.

## How It Works

Walk through the mechanism or process step by step. Use numbered lists for sequences, bullet lists for comparisons, or a clean Markdown table when comparing attributes side by side.

| Concept / Layer | Plain-Language Role | Example |
| :--- | :--- | :--- |
| Item A | What it does | Concrete illustration |
| Item B | What it does | Concrete illustration |

## Common Misconceptions, Limits, and Open Questions

Address where people commonly get confused, what the technology or scientific model cannot do, or where current evidence remains incomplete.

## How to Learn More Next

Offer a practical, structured next step for curious readers—related foundational concepts, primary documentation, or introductory learning paths.

---

## Editorial Verification Notes (Remove Before Database Import)

- [ ] Research file created in `content/research/<slug>-research.md`
- [ ] Every statistical or factual claim matched to a verified source URL above
- [ ] No fabricated citations, quotes, or dates
- [ ] Human review completed
