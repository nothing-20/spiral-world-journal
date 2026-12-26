import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildStaticPageMetadata({
  title: "Privacy Policy",
  description:
    "Initial privacy policy explaining current website operation, hosting technical logs, and how future updates will be communicated at Spiral World Journal.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      eyebrow="PRIVACY"
      title={
        <>
          Privacy <em>Policy.</em>
        </>
      }
      lead="This practical initial privacy notice describes how Spiral World Journal currently operates at blog.spiralworld.in and how we will communicate changes as new publication features are introduced."
      lastUpdated="Initial pre-launch policy draft"
    >
      <h2>Current website functionality</h2>
      <p>
        Spiral World Journal is currently operated as a public reading
        publication. At this stage:
      </p>
      <ul>
        <li>
          <strong>No reader accounts:</strong> Firebase Authentication and user
          accounts are not currently active for readers.
        </li>
        <li>
          <strong>No active analytics:</strong> Google Analytics and third-party
          behavioural tracking scripts are not currently active on this site.
        </li>
        <li>
          <strong>No active newsletter or form collection:</strong> Newsletter
          sign-up and online contact submission forms are not currently active,
          so no form-submitted personal data is collected through the website.
        </li>
        <li>
          <strong>No advertising or tracking cookies:</strong> Spiral World
          Journal does not currently set advertising, profiling, or tracking
          cookies in reader browsers.
        </li>
      </ul>

      <h2>Hosting and technical request data</h2>
      <p>
        When you visit a page on <code>blog.spiralworld.in</code>, our web
        hosting infrastructure (Vercel) and content delivery services may
        automatically process standard technical request information—such as
        your IP address, browser type, requested URL, referring page and request
        timestamp—in order to deliver pages securely, maintain availability and
        protect against abuse. Where articles display remote images, requests
        for those assets are subject to the technical processing of the
        respective asset host.
      </p>

      <h2>Future planned functionality</h2>
      <p>
        As Spiral World Journal develops, we plan to introduce an editorial
        content backend, consent-based newsletter subscriptions, privacy-minded
        site analytics and an editorial contact workflow. Those services are not
        currently collecting reader data.
      </p>

      <h2>Policy updates</h2>
      <p>
        Before any newsletter service, analytics tool, authentication feature, or
        third-party integration is activated, this Privacy Policy will be
        updated to clearly explain what information is processed, why it is
        used, how long it is retained and what choices readers have.
      </p>

      <h2>Contact details</h2>
      <p>
        Verified privacy contact details will be published on our{" "}
        <Link href="/contact">Contact page</Link> prior to public launch.
      </p>
    </PolicyPage>
  );
}
