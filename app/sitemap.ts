import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { getAllPublishedPublicArticles } from "@/lib/content/publicContent";
import { slugifyTag } from "@/lib/content/tags";
import { SITE_URL } from "@/lib/seo/constants";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publishedArticles = await getAllPublishedPublicArticles();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/archive`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/editorial-policy`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/corrections-policy`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/disclaimer`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/affiliate-disclosure`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  // Include category and tag routes only when they contain published articles.
  const activeCategoryIds = new Set(
    publishedArticles.map((article) => article.categoryId)
  );
  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.filter((category) =>
    activeCategoryIds.has(category.id)
  ).map((category) => ({
    url: `${SITE_URL}/categories/${category.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const activeTagSlugs = new Set<string>();
  for (const article of publishedArticles) {
    for (const tag of article.tags) {
      const slug = slugifyTag(tag);
      if (slug) activeTagSlugs.add(slug);
    }
  }
  const tagRoutes: MetadataRoute.Sitemap = Array.from(activeTagSlugs).map(
    (tagSlug) => ({
      url: `${SITE_URL}/tags/${tagSlug}`,
      changeFrequency: "weekly",
      priority: 0.6,
    })
  );

  const articleRoutes: MetadataRoute.Sitemap = publishedArticles.map(
    (article) => {
      const lastModified = article.updatedAt ?? article.publishedAt ?? undefined;
      return {
        url: `${SITE_URL}/articles/${article.slug}`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "weekly",
        priority: 0.8,
      };
    }
  );

  return [...staticRoutes, ...categoryRoutes, ...tagRoutes, ...articleRoutes];
}
