import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildStaticPageMetadata({
  title: "Contact",
  description:
    "How to reach Spiral World Journal for general enquiries, editorial feedback, factual corrections, and collaboration requests.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PolicyPage
      eyebrow="CONTACT"
      title={
        <>
          Reach the <em>publication.</em>
        </>
      }
      lead="Spiral World Journal welcomes thoughtful reader feedback, factual error reports and enquiries relating to technology, science and education."
      lastUpdated="Contact channels pending pre-launch configuration"
    >
      <div className="policy-notice">
        <strong>Verified contact details — configuration pending</strong>
        <p>
          Spiral World Journal is preparing its public launch at{" "}
          <code>blog.spiralworld.in</code>. A verified editorial email address
          and submission workflow have not yet been connected and will be
          published here prior to public launch.
        </p>
      </div>

      <h2>General enquiries</h2>
      <p>
        For general questions about Spiral World Journal, our publishing scope,
        or site accessibility, please use the verified general contact channel
        once published on this page.
      </p>

      <h2>Editorial feedback</h2>
      <p>
        We value constructive suggestions on clarity, topic coverage, or areas
        where a guide could be made more helpful for learners and general
        readers.
      </p>

      <h2>Corrections and factual error reports</h2>
      <p>
        If you spot a factual inaccuracy, broken reference, or outdated
        explanation in an article, please note the article URL, the specific
        passage, and any supporting source. All reports are handled in
        accordance with our{" "}
        <Link href="/corrections-policy">Corrections Policy</Link>.
      </p>

      <h2>Collaboration and partnership enquiries</h2>
      <p>
        Enquiries regarding educational collaborations, research communication
        projects, or transparent sponsorship/affiliate proposals may be directed
        to the editorial desk once the verified contact address is published.
        Commercial relationships never influence editorial independence — see our{" "}
        <Link href="/editorial-policy">Editorial Policy</Link> and{" "}
        <Link href="/affiliate-disclosure">Affiliate Disclosure</Link>.
      </p>
    </PolicyPage>
  );
}
