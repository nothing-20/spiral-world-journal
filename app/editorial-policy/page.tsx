import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildStaticPageMetadata({
  title: "Editorial Policy",
  description:
    "Editorial standards at Spiral World Journal covering originality, source verification, fact-checking, responsible AI assistance, and human review.",
  path: "/editorial-policy",
});

export default function EditorialPolicyPage() {
  return (
    <PolicyPage
      eyebrow="EDITORIAL STANDARDS"
      title={
        <>
          Editorial <em>Policy.</em>
        </>
      }
      lead="Our editorial policy sets out the standards of accuracy, independence, verification and transparency that guide writing published on Spiral World Journal."
      lastUpdated="Initial publication policy"
    >
      <h2>Originality and independent editorial judgement</h2>
      <p>
        Articles published on Spiral World Journal are written to serve readers
        first. Topic selection, explanations, comparisons and conclusions are
        guided by independent editorial judgement rather than commercial
        pressure. Content must be original and must not copy or paraphrase
        external publications without proper attribution.
      </p>

      <h2>Source verification and research</h2>
      <p>
        Writers and editors are expected to consult reliable primary and
        authoritative secondary sources—such as peer-reviewed research,
        technical specifications, official documentation and established reference
        works—and link to relevant supporting material where helpful.
      </p>

      <h2>Fact-checking</h2>
      <p>
        Factual claims, technical definitions, dates, measurements and
        scientific explanations must be checked against credible evidence before
        publication. Where scientific consensus is evolving or a topic involves
        genuine uncertainty, articles should state those limits plainly.
      </p>

      <h2>Facts, opinions and interpretations</h2>
      <p>
        Spiral World Journal distinguishes clearly between verifiable facts,
        established technical principles and editorial interpretation or
        educational guidance. Speculative claims or personal viewpoints should be
        clearly framed as such rather than presented as settled fact.
      </p>

      <h2>Responsible AI assistance and human review</h2>
      <p>
        AI-assisted tools may be used to support outlining, drafting,
        summarising notes, or organising research. However, AI tools do not
        replace editorial responsibility. Every published article must undergo
        human review, verification of factual accuracy and editorial sign-off
        prior to publication.
      </p>

      <h2>Zero tolerance for fabricated material</h2>
      <p>
        Spiral World Journal strictly prohibits the publication of fabricated
        references, invented sources, non-existent quotations, or unverified
        research findings. Any reference cited in an article must correspond to
        a real, reviewed source.
      </p>

      <h2>Transparency and corrections</h2>
      <p>
        If a published article contains an error or requires clarification, we
        update it transparently in accordance with our{" "}
        <Link href="/corrections-policy">Corrections Policy</Link>. Readers may
        report concerns via our <Link href="/contact">Contact page</Link>.
      </p>
    </PolicyPage>
  );
}
