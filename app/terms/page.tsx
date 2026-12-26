import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildStaticPageMetadata({
  title: "Terms of Use",
  description:
    "Terms of use governing acceptable use, intellectual property, external links, and availability for Spiral World Journal.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PolicyPage
      eyebrow="TERMS"
      title={
        <>
          Terms of <em>Use.</em>
        </>
      }
      lead="By accessing and reading Spiral World Journal at blog.spiralworld.in, you agree to use the website responsibly under the terms set out below."
      lastUpdated="Initial publication terms"
    >
      <h2>Acceptable website use</h2>
      <p>
        Spiral World Journal is provided for personal reading, study and
        informational reference. You agree not to misuse the website—including
        attempting to disrupt service availability, probe or bypass security
        controls, or engage in automated scraping that degrades access for
        other readers.
      </p>

      <h2>Intellectual property and content ownership</h2>
      <p>
        Unless otherwise noted, original articles, editorial structure, branding
        and visual design on Spiral World Journal remain the intellectual
        property of Spiral World Journal. Third-party images, trademarks, or
        quoted excerpts remain the property of their respective owners.
      </p>

      <h2>Restrictions on unauthorised copying</h2>
      <p>
        You may share links to articles and quote brief passages with clear
        attribution and a link back to the original article on{" "}
        <code>blog.spiralworld.in</code>. You may not republish, redistribute,
        sell, or mirror full articles or substantial portions of the publication
        without prior written permission.
      </p>

      <h2>External links</h2>
      <p>
        Articles may link to external websites, documentation, or research
        sources for further reading. Spiral World Journal does not control and is
        not responsible for the content, accuracy, or practices of external
        websites.
      </p>

      <h2>Availability and changes to the website</h2>
      <p>
        We aim to keep the website reliable and accessible, but we do not
        guarantee uninterrupted availability. We may update, revise, or remove
        articles, features, or sections of the site as the publication evolves.
      </p>

      <h2>Limitation of responsibility</h2>
      <p>
        Content on Spiral World Journal is provided for general educational and
        informational purposes on an &ldquo;as-available&rdquo; basis. To the
        extent permitted by applicable law, Spiral World Journal is not
        responsible for decisions made or outcomes resulting from reliance on
        material published on the site. Please also review our{" "}
        <Link href="/disclaimer">Disclaimer</Link>.
      </p>

      <h2>Contact</h2>
      <p>
        Verified publication contact details for enquiries regarding these terms
        will be published on our <Link href="/contact">Contact page</Link> prior
        to public launch.
      </p>
    </PolicyPage>
  );
}
