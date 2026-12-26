import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildStaticPageMetadata({
  title: "Disclaimer",
  description:
    "Educational and informational disclaimer for articles and guides published on Spiral World Journal.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <PolicyPage
      eyebrow="DISCLOSURE"
      title={
        <>
          Editorial <em>Disclaimer.</em>
        </>
      }
      lead="Articles and guides on Spiral World Journal are published for general educational and informational purposes only."
      lastUpdated="Initial publication disclaimer"
    >
      <h2>Educational and informational purpose</h2>
      <p>
        Spiral World Journal publishes explanatory writing on technology,
        science and education. Nothing on this website constitutes formal
        professional, legal, financial, medical, engineering, or academic
        advice.
      </p>

      <h2>Evolving knowledge in technology and science</h2>
      <p>
        Technology, software ecosystems and scientific understanding change
        continuously. While we strive to review and verify information at the
        time of writing, explanations and technical details may become outdated
        as standards, tools and research advance.
      </p>

      <h2>Independent verification</h2>
      <p>
        Readers should independently verify important technical specifications,
        security practices, academic requirements, or safety-critical details
        using official documentation or qualified professionals before making
        important decisions.
      </p>

      <h2>No guarantee of outcomes</h2>
      <p>
        Learning roadmaps, tutorials and conceptual guides are intended to
        support understanding. Spiral World Journal makes no guarantee of
        specific educational, career, financial, technical, or professional
        outcomes from applying ideas discussed in our articles.
      </p>

      <h2>External references</h2>
      <p>
        References and links to external papers, organisations, or tools are
        provided for context and further reading only and do not imply
        endorsement by Spiral World Journal. If you spot an error, please let us
        know via our <Link href="/corrections-policy">Corrections Policy</Link>.
      </p>
    </PolicyPage>
  );
}
