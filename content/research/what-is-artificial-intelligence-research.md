# Research Brief: What Is Artificial Intelligence? A Clear Beginner's Guide

- **Target Slug:** `what-is-artificial-intelligence`
- **Category:** Technology (`Technology & Innovation`)
- **Core Reader Question:** What does "artificial intelligence" actually mean in computing, how do modern AI systems learn and produce outputs, and what are their real technical limitations?
- **Research Date:** 2026-12-26

## Key Claims & Verified Sources

1. **Historical scientific definition of AI (1955):**
   - *Claim:* John McCarthy coined AI in 1955 and defined it in the inspected Stanford HAI glossary as *"the science and engineering of making intelligent machines."* (Note: the longer phrase *"...especially intelligent computer programs"* appears in McCarthy's separate FAQ, not in this Stanford HAI PDF.)
   - *Source:* Stanford HAI — *Artificial Intelligence Definitions* (v1.2, April 2022, Prof. Christopher Manning)
   - *URL:* https://hai.stanford.edu/assets/files/2023-03/AI-Key-Terms-Glossary-Definition.pdf
   - *Verification status:* Verified directly from PDF (`page_text` inspection).

2. **Operational systems definition (NIST / OECD / ISO/IEC 22989):**
   - *Claim:* NIST AI RMF 1.0 (Executive Summary, p. 1) defines an AI system as an engineered or machine-based system that can, for a given set of objectives, generate outputs such as predictions, recommendations, or decisions influencing real or virtual environments, designed to operate with varying levels of autonomy.
   - *Source:* National Institute of Standards and Technology (NIST) — *Artificial Intelligence Risk Management Framework (AI RMF 1.0, NIST AI 100-1)* (January 2023)
   - *URL:* https://nvlpubs.nist.gov/nistpubs/ai/nist.ai.100-1.pdf
   - *Verification status:* Verified directly from PDF (`page_text` inspection).

3. **Learning paradigms, transformers, foundation models & opacity:**
   - *Claim:* Supervised learning (labelled examples), unsupervised/self-supervised learning (unlabelled structure / next-word prediction), reinforcement learning (action sequences optimising rewards), transformers (attention mechanism), foundation models, and opacity ("black box") in connectionist ANNs vs. GOFAI.
   - *Source:* Stanford HAI — *Artificial Intelligence Definitions*; Stanford Encyclopedia of Philosophy — *Epistemology of Artificial Intelligence*
   - *URL:* https://plato.stanford.edu/entries/epistemology-ai/
   - *Verification status:* Verified directly from HTML and PDF text.

4. **Narrow vs. general-purpose / foundation models and limitations:**
   - *Claim:* Most deployed systems are specialized ("narrow") or pattern-based models trained on large datasets; reliability depends on training data quality, context, evaluation, and human oversight, and systems can produce plausible-sounding errors or reflect dataset biases.
   - *Source:* NIST AI RMF 1.0; Stanford HAI — *Artificial Intelligence Definitions*
   - *Verification status:* Verified.

## Technical Terms to Define

- **Algorithm:** A finite set of step-by-step instructions a computer follows to solve a problem or complete a task.
- **Machine Learning (ML):** A subfield of AI in which a system improves performance on a task by identifying patterns in training data rather than relying solely on manually written rules.
- **Neural Network & Deep Learning:** A machine-learning architecture inspired loosely by connected nodes ("layers") that learns hierarchical representations from large datasets.
- **Generative AI:** Models capable of generating new text, images, audio, or code in response to prompts based on learned patterns.
- **Training Data & Parameters:** The examples a model learns from and the numerical weights adjusted during training.

## Open Questions / Limitations to State Clearly

- AI systems do not "understand" the world the way humans do; fluent output does not guarantee factual accuracy.
- Performance depends heavily on data representativeness, task boundaries, and ongoing evaluation.
- Ethical, privacy, and reliability risks require appropriate human oversight rather than blind automation.
