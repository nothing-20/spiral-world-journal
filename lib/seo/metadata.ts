import type { Metadata } from "next";
import { buildAlternates, SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export function buildStaticPageMetadata({
  title,
  description,
  path,
  robots,
}: {
  title: string;
  description: string;
  path: string;
  robots?: Metadata["robots"];
}): Metadata {
  return {
    title,
    description,
    alternates: buildAlternates(path),
    ...(robots ? { robots } : {}),
    openGraph: {
      type: "website",
      url: `${SITE_URL}${path}`,
      title: `${title} | ${SITE_NAME}`,
      description,
    },
    twitter: {
      card: "summary",
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  };
}
