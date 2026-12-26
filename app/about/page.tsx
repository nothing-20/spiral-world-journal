import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildStaticPageMetadata({
  title: "About",
  description:
    "About Spiral World Journal — an independent digital publication explaining technology, science and education in a clear, accessible and evidence-based manner.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <PolicyPage
      eyebrow="ABOUT THE JOURNAL"
      title={
        <>
          Curiosity deserves
          <br />
          <em>good explanations.</em>
        </>
      }
      lead="Spiral World Journal is an independent digital publication at blog.spiralworld.in dedicated to explaining complicated developments in technology, science and education in a clear, accessible and evidence-based manner."
    >
      <h2>Who we are</h2>
      <p>
        Spiral World Journal is an independent English-language digital
        publication built for global readers who want clarity without hype. We
        focus on structured, thoughtful writing that helps readers build genuine
        understanding across complex subjects.
      </p>

      <h2>Why the publication exists</h2>
      <p>
        Important developments in science, software and learning are often
        locked behind dense jargon or reduced to brief headlines. When
        explanations are either too technical or too shallow, curious readers
        are left with fragmented answers.
      </p>
      <p>
        Our mission is to bridge that gap: to make demanding subjects
        approachable while preserving accuracy, nuance and intellectual honesty.
      </p>

      <h2>What readers can expect</h2>
      <p>
        We publish introductory guides, conceptual explainers and structured
        learning pathways across three core categories:
      </p>
      <ul>
        <li>
          <strong>
            <Link href="/categories/technology">Technology &amp; Innovation</Link>:
          </strong>{" "}
          Artificial intelligence, software systems, networking, cybersecurity
          and how modern computing works.
        </li>
        <li>
          <strong>
            <Link href="/categories/science">Science &amp; Discovery</Link>:
          </strong>{" "}
          Physics, space, Earth systems and scientific principles explained
          from first principles.
        </li>
        <li>
          <strong>
            <Link href="/categories/education">Education &amp; Knowledge</Link>:
          </strong>{" "}
          Learning roadmaps, research literacy and practical methods for
          building lasting understanding.
        </li>
      </ul>

      <h2>Our commitment to accuracy and clarity</h2>
      <p>
        Every article aims to explain technical terms in plain language, cite
        reliable primary or authoritative sources where relevant, and state
        clearly what is established versus what remains uncertain. When errors
        occur, we address them openly under our{" "}
        <Link href="/corrections-policy">Corrections Policy</Link>.
      </p>

      <h2>Responsible AI-assisted research and writing</h2>
      <p>
        Modern AI tools can be useful for brainstorming outlines, organising
        research notes and checking readability. However, automated tools can
        also introduce inaccuracies or unsupported claims. At Spiral World
        Journal, AI assistance never replaces human editorial judgement: all
        claims, structure, citations and final text remain subject to human
        verification and review prior to publication, as detailed in our{" "}
        <Link href="/editorial-policy">Editorial Policy</Link>.
      </p>

      <h2>Get in touch</h2>
      <p>
        Reader feedback and error reports help improve the journal. Visit our{" "}
        <Link href="/contact">Contact page</Link> for enquiry channels and
        publication policies.
      </p>

      <p className="about-signoff">Explore. Understand. Discover.</p>
    </PolicyPage>
  );
}
