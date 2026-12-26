# Spiral World Journal — Research & Fact-Checking Guidelines

Spiral World Journal's credibility depends on accuracy, intellectual honesty, and verifiable sourcing. All articles—including introductory guides for beginners—must follow these research and fact-checking standards.

---

## 1. Source Hierarchy

Always prioritise primary and authoritative sources over secondary summaries:

1. **Tier 1 — Primary & Authoritative Sources (Preferred):**
   - Peer-reviewed scientific papers and review articles (e.g., *Nature*, *Science*, *IEEE*, *ACM*, arXiv preprints clearly labelled as preprints).
   - Official technical specifications and standards (e.g., IETF RFCs, W3C specs, ISO standards, official language/framework documentation).
   - Public scientific institutions and space/research agencies (e.g., NASA, ESA, CERN, NIST, WHO, UNESCO).
   - University textbooks and open courseware from recognised academic institutions.
2. **Tier 2 — Established Reference & Institutional Sources:**
   - Reputable science/technology journalism with editorial fact-checking, university press releases linked to the underlying paper, and encyclopedic references used as starting points to locate primary sources.
3. **Tier 3 — Unacceptable as Sole Proof:**
   - Anonymous blog posts, unverified social media threads, AI-generated summaries, marketing brochures, or SEO content farms. Never cite these as factual authority.

---

## 2. Core Verification Rules

- **Verify every factual claim:** Check dates, definitions, physical constants, protocol names, historical milestones, and numerical claims directly against a Tier 1 or Tier 2 source.
- **Read the actual source:** Never cite a paper, book, or URL solely because another article cited it. Open and read the source you list.
- **Never fabricate anything:**
  - **No invented citations or URLs.**
  - **No fabricated statistics, percentages, or benchmark numbers.**
  - **No invented quotations or paraphrased quotes presented in quotation marks.**
  - **No extrapolated research findings** (e.g., turning a small mouse study or narrow benchmark into a universal claim).
- **Record exact source URLs:** Log every verified reference in `content/research/<slug>-research.md` and include reader-helpful sources in the article's `references` frontmatter.

---

## 3. Distinguishing Facts, Interpretations, and Predictions

Readers must always know what kind of claim they are reading:

- **Established facts & consensus:** State clearly with appropriate precision (e.g., *"HTTP/2 multiplexes streams over a single TCP connection, as defined in RFC 9113."*).
- **Active research or scientific uncertainty:** Name the uncertainty explicitly (e.g., *"Researchers continue to investigate why..."* or *"Evidence to date suggests..."*).
- **Editorial guidance & recommendations:** Frame clearly as practical advice rather than absolute law (e.g., *"For most beginners, starting with one general-purpose language helps..."*).
- **Predictions & future trends:** Label projections clearly as conditional possibilities, never as guaranteed outcomes.

---

## 4. Research Brief Format (`content/research/<slug>-research.md`)

Before drafting an article, create a brief research file containing:

```markdown
# Research Brief: <Article Title>

- **Target Slug:** `<slug>`
- **Category:** Technology | Science | Education
- **Core Reader Question:** What question does this article answer?

## Key Claims to Verify
1. Claim: ...
   - Source: <Title — Publisher>
   - URL: https://...
   - Verification status: Verified / Needs follow-up

## Technical Terms to Define
- Term 1: Plain-English definition
- Term 2: Plain-English definition

## Open Questions / Limitations to State Clearly
- ...
```

---

## 5. Handling Discrepancies During Fact-Checking

If a claim in a draft cannot be verified from a reliable source:
1. Either find an authoritative source that directly supports it,
2. Narrow/qualify the statement to match what the evidence actually supports, or
3. **Remove the claim completely.** Accuracy always takes precedence over keeping a clever sentence.
