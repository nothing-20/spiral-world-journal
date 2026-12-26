import "server-only";

import type { CategoryId } from "@/lib/categories";
import { getFallbackPublicArticles } from "@/lib/content/fallbackArticles";
import { matchesTagSlug, slugifyTag } from "@/lib/content/tags";
import {
  getFirebaseAdminStatus,
  isFirebaseAdminConfigured,
} from "@/lib/firebase/admin";
import {
  getArticleBySlug as getFirebaseArticleBySlug,
  getFeaturedArticle as getFirebaseFeaturedArticle,
  getPublishedArticleSlugs,
  getPublishedArticles as getFirebasePublishedArticles,
} from "@/lib/repositories/articles";
import type { ContentSource, PublicArticle } from "@/lib/types/article";

export interface PublicJournalFeed {
  source: ContentSource;
  isFallback: boolean;
  fallbackReason?: string;
  featuredArticle: PublicArticle | null;
  articles: PublicArticle[];
}

export interface ReadableArticlesCollection {
  source: ContentSource;
  isFallback: boolean;
  articles: PublicArticle[];
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

export async function getAllReadablePublicArticles(
  limit = 100
): Promise<ReadableArticlesCollection> {
  if (!isFirebaseAdminConfigured()) {
    return {
      source: "fallback",
      isFallback: true,
      articles: getFallbackPublicArticles(),
    };
  }

  try {
    const articles = await getFirebasePublishedArticles({ limit });
    return {
      source: "firebase",
      isFallback: false,
      articles: articles.filter((article) => article.status === "published"),
    };
  } catch (error) {
    console.error("[Journal] Failed to load readable articles from Firestore:", error);
    return {
      source: "firebase",
      isFallback: false,
      articles: [],
    };
  }
}

export async function getPublicJournalFeed(options?: {
  categoryId?: CategoryId;
}): Promise<PublicJournalFeed> {
  if (!isFirebaseAdminConfigured()) {
    const status = getFirebaseAdminStatus();
    const fallbackArticles = getFallbackPublicArticles();
    const featured =
      fallbackArticles.find((article) => article.featured) ??
      fallbackArticles[0] ??
      null;

    const filtered = options?.categoryId
      ? fallbackArticles.filter(
          (article) => article.categoryId === options.categoryId
        )
      : fallbackArticles.filter((article) => article.id !== featured?.id);

    return {
      source: "fallback",
      isFallback: true,
      fallbackReason:
        status.error ?? "Firebase Admin credentials are not configured.",
      featuredArticle: featured,
      articles: filtered,
    };
  }

  try {
    const [featuredArticle, allPublished] = await Promise.all([
      getFirebaseFeaturedArticle(),
      getFirebasePublishedArticles({ categoryId: options?.categoryId }),
    ]);

    const listArticles = options?.categoryId
      ? allPublished
      : allPublished.filter((article) => article.id !== featuredArticle?.id);

    return {
      source: "firebase",
      isFallback: false,
      featuredArticle,
      articles: listArticles,
    };
  } catch (error) {
    console.error("[Journal] Failed to load published articles from Firestore:", error);
    return {
      source: "firebase",
      isFallback: false,
      featuredArticle: null,
      articles: [],
    };
  }
}

export async function getPublicArticlesByCategory(
  categoryId: CategoryId
): Promise<ReadableArticlesCollection> {
  const collection = await getAllReadablePublicArticles();
  return {
    ...collection,
    articles: collection.articles.filter(
      (article) => article.categoryId === categoryId
    ),
  };
}

export async function getPublicArticlesByTag(tagSlug: string): Promise<{
  tagName: string | null;
  tagSlug: string;
  isFallback: boolean;
  articles: PublicArticle[];
}> {
  const normalizedSlug = slugifyTag(tagSlug);
  if (!normalizedSlug) {
    return {
      tagName: null,
      tagSlug: "",
      isFallback: !isFirebaseAdminConfigured(),
      articles: [],
    };
  }

  const collection = await getAllReadablePublicArticles();
  let matchedTagName: string | null = null;

  const matchingArticles = collection.articles.filter((article) =>
    article.tags.some((tag) => {
      if (matchesTagSlug(tag, normalizedSlug)) {
        if (!matchedTagName) {
          matchedTagName = tag;
        }
        return true;
      }
      return false;
    })
  );

  return {
    tagName: matchedTagName,
    tagSlug: normalizedSlug,
    isFallback: collection.isFallback,
    articles: matchingArticles,
  };
}

export async function getAllPublicTags(): Promise<TagSummary[]> {
  const { articles } = await getAllReadablePublicArticles();
  const tagMap = new Map<string, TagSummary>();

  for (const article of articles) {
    const seenInArticle = new Set<string>();
    for (const rawTag of article.tags) {
      const slug = slugifyTag(rawTag);
      if (!slug || seenInArticle.has(slug)) continue;
      seenInArticle.add(slug);

      const existing = tagMap.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        tagMap.set(slug, { name: rawTag.trim(), slug, count: 1 });
      }
    }
  }

  return Array.from(tagMap.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
}

export async function getPublicRelatedArticles(
  currentArticle: PublicArticle,
  limit = 3
): Promise<PublicArticle[]> {
  const { articles } = await getAllReadablePublicArticles();
  const currentTags = new Set(
    currentArticle.tags.map((tag) => slugifyTag(tag)).filter(Boolean)
  );

  const scored: Array<{ article: PublicArticle; score: number }> = [];
  const seenIds = new Set<string>([currentArticle.id]);
  const seenSlugs = new Set<string>([currentArticle.slug]);

  for (const candidate of articles) {
    if (seenIds.has(candidate.id) || seenSlugs.has(candidate.slug)) {
      continue;
    }

    let sharedTagCount = 0;
    for (const tag of candidate.tags) {
      if (currentTags.has(slugifyTag(tag))) {
        sharedTagCount += 1;
      }
    }

    const sameCategory = candidate.categoryId === currentArticle.categoryId;
    const score = sharedTagCount * 3 + (sameCategory ? 2 : 0);

    if (score > 0) {
      seenIds.add(candidate.id);
      seenSlugs.add(candidate.slug);
      scored.push({ article: candidate, score });
    }
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const aTime = a.article.publishedAt?.getTime() ?? 0;
      const bTime = b.article.publishedAt?.getTime() ?? 0;
      return bTime - aTime;
    })
    .slice(0, limit)
    .map((entry) => entry.article);
}

export async function getPublicArticleBySlug(
  slug: string
): Promise<PublicArticle | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  if (!isFirebaseAdminConfigured()) {
    const fallbackArticles = getFallbackPublicArticles();
    return (
      fallbackArticles.find((article) => article.slug === normalized) ?? null
    );
  }

  try {
    return await getFirebaseArticleBySlug(normalized);
  } catch (error) {
    console.error(`[Journal] Failed to load article "${normalized}" from Firestore:`, error);
    return null;
  }
}

export async function getPublicArticleStaticSlugs(): Promise<string[]> {
  if (!isFirebaseAdminConfigured()) {
    return getFallbackPublicArticles().map((article) => article.slug);
  }

  try {
    return await getPublishedArticleSlugs();
  } catch (error) {
    console.error("[Journal] Failed to list article slugs for static params:", error);
    return [];
  }
}

/**
 * Returns only genuinely published articles for indexable discovery routes
 * (sitemap.xml, RSS feed.xml). Sample fallback drafts are excluded.
 */
export async function getAllPublishedPublicArticles(
  limit = 100
): Promise<PublicArticle[]> {
  if (!isFirebaseAdminConfigured()) {
    return [];
  }

  try {
    const articles = await getFirebasePublishedArticles({ limit });
    return articles.filter((article) => article.status === "published");
  } catch (error) {
    console.error("[Journal] Failed to load published articles for SEO feeds:", error);
    return [];
  }
}
