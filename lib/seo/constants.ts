export const SITE_URL = "https://blog.spiralworld.in";
export const SITE_NAME = "Spiral World Journal";
export const SITE_TAGLINE = "Explore. Understand. Discover.";
export const SITE_DEFAULT_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const SITE_DESCRIPTION =
  "Clear explanations and thoughtful guides on technology, science and education. Explore. Understand. Discover.";
export const SITE_HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=85";
export const SITE_LOGO_PATH = "/images/spiral-world-logo.png";
export const RSS_FEED_PATH = "/feed.xml";

export function buildAlternates(canonical: string) {
  return {
    canonical,
    types: {
      "application/rss+xml": [
        {
          url: RSS_FEED_PATH,
          title: `${SITE_NAME} RSS Feed`,
        },
      ],
    },
  };
}
