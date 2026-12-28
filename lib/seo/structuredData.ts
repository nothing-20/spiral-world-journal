import {
  SITE_DESCRIPTION,
  SITE_LOGO_PATH,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/constants";
import type { PublicArticle } from "@/lib/types/article";

export function buildWebsiteJsonLd() {
  const organizationId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        logo: `${SITE_URL}${SITE_LOGO_PATH}`,
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: {
          "@id": organizationId,
        },
      },
    ],
  };
}

export function buildArticleJsonLd(article: PublicArticle) {
  const articleUrl = `${SITE_URL}/articles/${article.slug}`;
  const authorName = article.author?.name?.trim();
  const isEditorialTeam = article.author?.slug === "editorial-team";

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    url: articleUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    articleSection: article.categoryId,
    inLanguage: "en",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}${SITE_LOGO_PATH}`,
      },
    },
    ...(authorName
      ? {
          author: {
            "@type": isEditorialTeam ? "Organization" : "Person",
            name: authorName,
          },
        }
      : {}),
    ...(article.publishedAt
      ? { datePublished: article.publishedAt.toISOString() }
      : {}),
    ...(article.source === "firebase"
      ? { dateModified: article.updatedAt.toISOString() }
      : {}),
    ...(article.coverImage ? { image: [article.coverImage] } : {}),
    ...(article.tags.length > 0 ? { keywords: article.tags.join(", ") } : {}),
  };
}
