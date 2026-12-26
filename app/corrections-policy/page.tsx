import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildStaticPageMetadata({
  title: "Corrections Policy",
  description:
    "How Spiral World Journal receives, reviews and publishes corrections for factual errors and outdated information.",
  path: "/corrections-policy",
});

export default function CorrectionsPolicyPage() {
  return (
    <PolicyPage
      eyebrow="ACCURACY & ACCOUNTABILITY"
      title={
        <>
          Corrections <em>Policy.</em>
        </>
      }
      lead="Accuracy matters to every reader. When Spiral World Journal makes a factual mistake or an explanation becomes outdated, we aim to review and correct it promptly."
      lastUpdated="Initial publication policy"
    >
      <h2>How readers can report errors</h2>
      <p>
        Readers who identify a potential factual error, broken citation,
        misleading phrasing, or technical inaccuracy are encouraged to report it
        through our <Link href="/contact">Contact page</Link>. Including the
        article title or URL, the passage in question and any reliable source
        helps us investigate efficiently.
      </p>

      <h2>How reports are reviewed</h2>
      <p>
        Every error report is reviewed against primary documentation, scientific
        literature, or verified technical references. Minor typographical fixes
        that do not alter meaning may be corrected directly; substantive factual
        concerns are checked before an edit is published.
      </p>

      <h2>How factual corrections are made</h2>
      <p>
        When a factual error is confirmed, the article text and affected
        references are updated so readers do not continue to rely on inaccurate
        information.
      </p>

      <h2>Communicating significant corrections</h2>
      <p>
        For significant factual corrections—such as errors that alter a core
        explanation, quantitative claim, or conclusion—Spiral World Journal will
        include a clear correction note on the affected article explaining what
        was changed and when the update occurred.
      </p>

      <h2>Handling outdated information</h2>
      <p>
        Technology, software and scientific knowledge evolve over time. Articles
        that remain accurate in principle but describe older specifications or
        practices may be periodically revised and marked with an updated review
        date, or accompanied by an editor&apos;s note indicating context where
        appropriate.
      </p>
    </PolicyPage>
  );
}
