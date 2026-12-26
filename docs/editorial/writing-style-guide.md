# Spiral World Journal — Writing Style Guide

**Tagline:** *Explore. Understand. Discover.*  
**Voice:** Clear, calm, curious, accurate, and respectful of the reader's intelligence.

---

## 1. Audience & Tone

- **Who we write for:** Global readers—students, beginners, educators, software builders, and lifelong learners—who want genuine understanding without condescension or hype.
- **How we sound:** Like a thoughtful teacher or domain practitioner explaining an idea clearly over a clean notebook. Never sensational, sarcastic, or overly academic.
- **Language consistency:** Write in clear, international English. Choose consistent spelling within each article (Spiral World Journal uses clean British/international editorial spelling such as *organise*, *recognise*, *colour*, *behaviour* in prose, while respecting exact proper nouns and technical identifiers like `color` in CSS or American paper titles).

---

## 2. Clarity & Technical Terminology

- **Explain technical terms on first use:** Do not drop acronyms or specialist words without context.
  - *Avoid:* "LLMs use BPE tokenization before positional encoding in the transformer stack."
  - *Prefer:* "Before a large language model processes text, it splits sentences into smaller pieces called **tokens**—which can be whole words, word fragments, or punctuation marks."
- **Avoid unnecessary jargon:** Use plain words where they express the exact same idea (*use* instead of *utilize*, *start* instead of *commence*, *because* instead of *due to the fact that*).
- **Use practical examples and analogies—carefully:** Ground abstract concepts in everyday scenarios, and note where an analogy stops holding true so readers are not misled.

---

## 3. Structure, Headings & Scannability

- **Do not use H1 (`#`) in the article body:** The article template renders the article `title` as the sole page `<h1>`. Begin body sections with `##` (H2) and use `###` (H3) for subsections.
- **Write meaningful `##` headings:** Readers see your `##` headings in the sticky **"In This Article"** sidebar. Headings should communicate substance, not vague labels:
  - *Weak:* `## Overview`, `## Details`, `## Conclusion`
  - *Strong:* `## How Packets Travel Across Networks`, `## What DNS Does Behind the Scenes`, `## Why Latency Differs from Bandwidth`
- **Keep paragraphs focused:** Aim for 2–4 sentences per paragraph. Break up dense explanations with bullet lists, numbered steps, or compact comparison tables.
- **Use tables thoughtfully:** When comparing 2–4 concepts across shared criteria, use a clean Markdown table with concise cell text (our article layout wraps tables in a horizontal scroll container for mobile safety).

---

## 4. Prioritising Reader Value Over Length

- **No filler or padding:** Never stretch an explanation to hit an arbitrary word count. Every paragraph should add clarity, context, an example, or an important caveat.
- **Right-sized depth:** A crisp 6-minute explanation that leaves the reader genuinely understanding how orbital velocity works is far better than a padded 20-minute essay.
- **Honest scope:** State early what the guide covers and point readers to next steps or deeper resources at the end.

---

## 5. SEO Without Compromising Quality

- **Write for humans first:** Never repeat keywords unnaturally ("keyword stuffing") in headings, excerpts, or body prose.
- **Clear titles and excerpts:**
  - `title`: Accurate, specific, and inviting (roughly 40–70 characters ideal, max 180).
  - `excerpt`: Plain summary of what the reader gains (roughly 120–160 characters ideal for search snippets, max 400).
- **Descriptive link text:** Write meaningful anchor text (`read the IETF HTTP/3 specification` rather than `click here`).

---

## 6. Visuals, Alt Text & Citations

- **Purposeful visuals:** Every cover or inline image should illuminate the subject rather than act as visual noise.
- **Literal `coverAlt` text:** Describe what the image depicts concisely without starting with *"Image of..."* or stuffing keywords.
- **Verified references:** List reputable sources in the article's `references` frontmatter so readers can explore primary material directly.
