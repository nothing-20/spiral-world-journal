import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildStaticPageMetadata({
  title: "Affiliate Disclosure",
  description:
    "Transparency policy explaining how Spiral World Journal handles future affiliate links and maintains editorial independence.",
  path: "/affiliate-disclosure",
});

export default function AffiliateDisclosurePage() {
  return (
    <PolicyPage
      eyebrow="TRANSPARENCY"
      title={
        <>
          Affiliate <em>Disclosure.</em>
        </>
      }
      lead="Spiral World Journal is committed to clear transparency regarding any future commercial or affiliate relationships."
      lastUpdated="No active affiliate partnerships"
    >
      <div className="policy-notice">
        <strong>Current status: no active affiliate links</strong>
        <p>
          Spiral World Journal does not currently participate in any affiliate
          marketing programmes and does not currently earn commissions from
          links on this website.
        </p>
      </div>

      <h2>Future affiliate links</h2>
      <p>
        In the future, select articles—such as book recommendations, educational
        resources, or learning tools—may include affiliate links. If you choose
        to make a qualifying purchase through an affiliate link, Spiral World
        Journal may earn a commission at no additional cost to you.
      </p>

      <h2>Clear on-page disclosure</h2>
      <p>
        Whenever an article includes affiliate links, a clear disclosure note
        will appear on that page before or alongside the relevant links so
        readers know when a commercial relationship applies.
      </p>

      <h2>Editorial independence</h2>
      <p>
        Potential commissions never dictate our editorial coverage, explanations,
        or recommendations. Products, books, or tools will only be referenced
        when they are genuinely relevant to the topic being explained, in
        accordance with our{" "}
        <Link href="/editorial-policy">Editorial Policy</Link>.
      </p>
    </PolicyPage>
  );
}
