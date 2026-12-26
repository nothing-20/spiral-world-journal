# Spiral World Journal — Editorial Review 01

**Review Date:** 2026-12-26  
**Scope:** Fact-checking, source inspection, editorial quality, structure, and SEO/accessibility review of the first three drafts in `content/articles/drafts/` and their research briefs in `content/research/`.  
**Code Impact:** Zero changes to `app/`, `components/`, `lib/`, styling, Firebase rules, or published content. Original drafts in `content/articles/drafts/` were preserved intact; revised manuscripts were saved to `content/articles/reviewed/`.

---

## Executive Outcomes Summary

| Article | Slug | Incoming Draft Findings | Final Classification | Key Remaining Action |
| :--- | :--- | :--- | :--- | :--- |
| What Is Artificial Intelligence? A Clear Beginner's Guide | `what-is-artificial-intelligence` | Exact McCarthy 1955 quote mismatch vs. Stanford HAI PDF; missing ML learning paradigms | **APPROVED** *(ready for final sign-off)* | Attach licensed cover image & final human sign-off |
| How Do Satellites Stay in Orbit Around Earth? | `satellites-stay-in-orbit` | Wrong NASA Chapter 3 title; uncited ISS `400 km` and disposal claims; unverified MEO range; missing diagram & cover image | **APPROVED** *(after follow-up remediation; ready for final sign-off)* | Stage SVG diagram & NASA cover image into Storage/`next.config.ts` prior to Phase 6 publish |
| How to Read and Understand a Research Paper | `how-to-read-research-paper` | IMRAD, preprints, and evaluation checks lacked dedicated citations; redundant mirror URL | **APPROVED** *(ready for final sign-off)* | Attach licensed cover image & final human sign-off |

---

## 1. Review: `what-is-artificial-intelligence`

- **Draft inspected:** `content/articles/drafts/what-is-artificial-intelligence.md`
- **Revised file:** `content/articles/reviewed/what-is-artificial-intelligence.md`

### Fact-Check Findings & Sources Verified
All three cited Tier 1 sources were directly fetched and inspected:
1. **Stanford HAI — *Artificial Intelligence Definitions*** (`https://hai.stanford.edu/assets/files/2023-03/AI-Key-Terms-Glossary-Definition.pdf`, PDF text inspected):
   - **Discrepancy caught in draft:** Draft line 40 attributed `"the science and engineering of making intelligent machines, especially intelligent computer programs"` to McCarthy 1955 via Stanford HAI. The inspected Stanford HAI PDF quotes McCarthy verbatim only as `"the science and engineering of making intelligent machines."` (The extended clause comes from McCarthy's separate FAQ, not this PDF.) Corrected in `reviewed/`.
2. **NIST — *Artificial Intelligence Risk Management Framework (AI RMF 1.0, NIST AI 100-1)*** (`https://nvlpubs.nist.gov/nistpubs/ai/nist.ai.100-1.pdf`, pages 1–10 inspected):
   - Operational AI system definition, socio-technical framing, and human-oversight guidance verified verbatim.
3. **Stanford Encyclopedia of Philosophy — *Epistemology of Artificial Intelligence*** (`https://plato.stanford.edu/entries/epistemology-ai/`, HTML text inspected):
   - Symbolic/GOFAI vs. connectionist/ANN/ML distinction and opacity ("black box") framing verified.

### Unsupported Claims / Missing Concepts Addressed
- The draft omitted the three core ML training paradigms (**supervised**, **unsupervised / self-supervised**, and **reinforcement learning**) as well as **transformers** and **foundation models**, all of which are defined in the inspected Stanford HAI source. Added in plain language.

### Editorial & SEO Changes Made
- Corrected McCarthy 1955 exact quotation; added learning paradigms and opacity terminology; tightened transitions; added internal links to `/categories/technology` and `/articles/how-large-language-models-work`; updated `readingTime` to `9` minutes; verified single `<h1>` rule (body starts with `##`).

### Classification & Remaining Work
- **Classification:** **A. APPROVED** — Ready for final editorial sign-off.
- **Remaining before publication:** Source and licence a non-cliché geometric cover image (`coverImage`, `imageCredit`) and complete final human sign-off.

---

## 2. Review: `satellites-stay-in-orbit`

- **Draft inspected:** `content/articles/drafts/satellites-stay-in-orbit.md`
- **Revised file:** `content/articles/reviewed/satellites-stay-in-orbit.md`

### Fact-Check Findings & Sources Verified
Five primary NASA and ESA sources were fetched and inspected directly:
1. **NASA Science — *Chapter 3: Gravity & Mechanics*** (`https://science.nasa.gov/learn/basics-of-space-flight/chapter3-4/`):
   - **Title correction:** Draft mislabelled this URL `"Basics of Space Flight: Trajectories and Orbits (Chapters 3–4)"`. Corrected to the actual title `"Chapter 3: Gravity & Mechanics - NASA Science"`.
   - Verified Newton's cannonball analogy, free fall, `~150 km` / `~30,000 km/hr (~19,000 mph)`, and `periapsis`/`apoapsis`.
2. **NASA — *What Is an Orbit?*** (`https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-an-orbit/`):
   - Verified Newton's first law, momentum vs. gravity balance, and `150 miles (242 kilometers)` / `~17,000 miles per hour`.
3. **NASA — *What Is the International Space Station?*** (`https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-the-international-space-station/`):
   - **Gap fixed:** Draft claimed `"roughly 400 kilometres"` for the ISS without an ISS source. Added this inspected NASA page (`~250 miles`, `17,500 mph`, `~90 minutes`).
4. **ESA — *Types of orbits*** (`https://www.esa.int/articles/about-us/directorates/space-transportation/types-of-orbits`):
   - **Discrepancies fixed:** Draft used `~160 km` for LEO lower limit (`esa-orbits` states `180 km` practical lower bound and `2,000 km` upper bound; `~7.8 km/s`), and cited `20,000–23,200 km` for GPS/Galileo in MEO—a range absent from `esa-orbits`. Removed the unverified MEO parenthetical (`20,000–23,200 km`) and aligned LEO/GEO/SSO figures strictly to ESA's published numbers (`35,786 km`, `23h 56m 4s`, `~3 km/s`).
5. **ESA — *Mitigating space debris generation*** (`https://www.esa.int/articles/mitigating-space-debris-generation`):
   - **Gap fixed:** Draft discussed end-of-life de-orbiting and disposal orbits without any space-debris source. Added this inspected ESA page grounding the 5-year LEO clearance rule, re-orbiting, and passivation.

### Unresolved Questions & Remaining Editorial Needs
All factual, numerical, visual, and licensing items identified in the initial review have now been resolved in the follow-up pass:
1. **Original SVG Diagram Created (`content/images/satellites-stay-in-orbit-diagram.svg`):** Added a two-panel accessible SVG combining Panel A (Newton's cannonball schematic with tangential velocity `v` and inward gravity `Fg` vectors, explicitly marked *not to scale*) and Panel B (Earth orbital zones LEO `180–2,000 km`, MEO `2,000–35,786 km` with Galileo `23,222 km`, and GEO `35,786 km` drawn to true proportional radial scale against Earth's `6,371 km` mean radius from NASA's Earth Fact Sheet).
2. **Official NASA Cover Image & Rights Verified:** Selected NASA Johnson Space Center photograph `iss072e352045` (*"A trio of CubeSats is ejected into Earth orbit..."*, `https://images-assets.nasa.gov/image/iss072e352045/iss072e352045~large.jpg`, details `https://images.nasa.gov/details/iss072e352045`). Inspected `images-api.nasa.gov/metadata/iss072e352045` (no `SecondaryCreator`, `EXIF:Copyright`, or `XMP:Rights`), visually inspected the image (zero identifiable astronauts, zero NASA insignia), and verified compliance with NASA's official Media Usage Guidelines (`https://www.nasa.gov/nasa-brand-center/images-and-media/`) with attribution `NASA / Butch Wilmore`.
3. **Numerical Consistency & Source Additions:** Inspected and added NASA's *Earth Fact Sheet* (`https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html`) and ESA's *What is Galileo?* (`https://www.esa.int/Applications/Navigation/Galileo/What_is_Galileo`, confirming `23,222 km` MEO altitude). Standardised prose on SI units (`km`, `km/h`, `km/s`) with parenthesised imperial figures where NASA sources use miles/mph, and added an explicit subsection (*"Why Reference Numbers Sometimes Differ Slightly"*) reconciling rounded introductory figures (`37,015 km` / `24 hours`) with exact sidereal/equatorial values (`35,786 km` / `23h 56m 4s`).

### Classification & Remaining Work
- **Classification:** **A. APPROVED** — Ready for final editorial sign-off.
- **Remaining technical/operational work before Phase 6 live publishing:** Upload `iss072e352045~large.jpg` and `satellites-stay-in-orbit-diagram.svg` to Firebase Storage (`articles/covers/satellites-stay-in-orbit/` and `articles/content/satellites-stay-in-orbit/`)—or add `images-assets.nasa.gov` to `next.config.ts`—and convert the inline SVG markdown path when importing into Firestore. *(Note: NASA Media Usage Guidelines permit editorial/informational use without implying NASA endorsement; if promotional commercial sponsorship is ever placed around the image in future phases, review commercial clearance rules first.)*

---

## 3. Review: `how-to-read-research-paper`

- **Draft inspected:** `content/articles/drafts/how-to-read-research-paper.md`
- **Revised file:** `content/articles/reviewed/how-to-read-research-paper.md`

### Fact-Check Findings & Sources Verified
Four primary/institutional sources were fetched and inspected directly:
1. **S. Keshav — *"How to Read a Paper"* (*ACM SIGCOMM CCR*, July 2007)** (`http://ccr.sigcomm.org/online/files/p83-keshavA.pdf`, 2-page PDF inspected):
   - Verified Three-Pass Method, Pass 1 (5–10 min) + Five Cs, Pass 2 (up to 1 hour, figures/axes/error bars), and Pass 3 (`~1 hour` experienced / `4–5 hours` beginners; virtual re-implementation).
   - Removed the redundant Stanford mirror PDF (`HowtoReadPaper.pdf`) from `references`.
2. **Jawaid & Jawaid (2019) — *"How to write introduction and discussion"*** (`https://pmc.ncbi.nlm.nih.gov/articles/PMC6398301/`, HTML inspected):
   - **Gap fixed:** Draft explained IMRAD without an IMRAD reference. Added this PMC source supporting IMRAD structure and study limitations.
3. **PubMed Central Scoping Review (`PMC12829155`)** (`https://pmc.ncbi.nlm.nih.gov/articles/PMC12829155/`, HTML inspected):
   - **Gap fixed:** Draft contrasted preprints vs. peer-reviewed articles without a supporting reference. Added this inspected PMC scoping review of 40 health-science studies supporting the distinction (including stronger funding and conflict-of-interest reporting in peer-reviewed versions).
4. **NIH / NCCIH — *Know the Science: Checklist for Understanding Health News Stories*** (`https://www.nccih.nih.gov/health/know-science/facts-health-news-stories/checklist-for-understanding-health-news-stories`, HTML inspected):
   - **Gap fixed:** Grounded the study evaluation questions (human vs. lab/animal testing, sample size, limitations, replication, funding conflicts) in an authoritative public science-literacy resource.

### Editorial & Scope Adjustments Made
- Refined Pass 3 timing in the table to reflect Keshav's exact range (`~1 hour (experienced) to 4–5 hours (beginners)`).
- Explicitly scoped IMRAD and health-science evaluation examples so readers understand how paper layouts differ in mathematics, computer systems, and the humanities.
- Added internal link to `/categories/education` and updated `readingTime` to `9` minutes.

### Classification & Remaining Work
- **Classification:** **A. APPROVED** — Ready for final editorial sign-off.
- **Remaining before publication:** Source and licence a clean study-desk cover image (`coverImage`, `imageCredit`) and complete final human sign-off. *(Optional enhancement: add a humanities/social-science reading reference if expanding beyond STEM/health examples.)*
