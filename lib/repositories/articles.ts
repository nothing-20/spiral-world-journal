import "server-only";

import type { CategoryId } from "@/lib/categories";
import { getAdminFirestore, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { FIRESTORE_COLLECTIONS } from "@/lib/firebase/collections";
import { FirebaseConfigurationError } from "@/lib/firebase/config";
import { mapFirestoreDocToArticle } from "@/lib/firebase/mappers";
import {
  DEFAULT_EDITORIAL_AUTHOR,
  getAuthorsByIds,
} from "@/lib/repositories/authors";
import type { Article, PublicArticle } from "@/lib/types/article";

const DEFAULT_ARTICLES_LIMIT = 24;
const MAX_ARTICLES_LIMIT = 60;

function normalizeLimit(limit?: number): number {
  if (!limit || !Number.isFinite(limit) || limit < 1) {
    return DEFAULT_ARTICLES_LIMIT;
  }
  return Math.min(Math.floor(limit), MAX_ARTICLES_LIMIT);
}

function requireConfiguredFirestore() {
  if (!isFirebaseAdminConfigured()) {
    throw new FirebaseConfigurationError(
      "Firebase Admin SDK is not configured for public article retrieval."
    );
  }
  return getAdminFirestore();
}

async function attachAuthors(articles: Article[]): Promise<PublicArticle[]> {
  const publishedOnly = articles.filter(
    (article) => article.status === "published"
  );
  if (publishedOnly.length === 0) {
    return [];
  }

  const authorMap = await getAuthorsByIds(
    publishedOnly.map((article) => article.authorId)
  );

  return publishedOnly.map((article) => {
    const resolvedAuthor = authorMap.get(article.authorId);
    return {
      ...article,
      source: "firebase",
      author: resolvedAuthor
        ? {
            id: resolvedAuthor.id,
            name: resolvedAuthor.name,
            slug: resolvedAuthor.slug,
            role: resolvedAuthor.role,
            profileImage: resolvedAuthor.profileImage,
          }
        : {
            ...DEFAULT_EDITORIAL_AUTHOR,
            id: article.authorId || DEFAULT_EDITORIAL_AUTHOR.id,
          },
    };
  });
}

export async function getPublishedArticles(options?: {
  limit?: number;
  categoryId?: CategoryId;
}): Promise<PublicArticle[]> {
  const db = requireConfiguredFirestore();
  const limit = normalizeLimit(options?.limit);

  let query = db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .where("status", "==", "published");

  if (options?.categoryId) {
    query = query.where("categoryId", "==", options.categoryId);
  }

  const snapshot = await query.orderBy("publishedAt", "desc").limit(limit).get();

  const parsed = snapshot.docs
    .map(mapFirestoreDocToArticle)
    .filter((article): article is Article => article !== null);

  return attachAuthors(parsed);
}

export async function getFeaturedArticle(): Promise<PublicArticle | null> {
  const db = requireConfiguredFirestore();

  const featuredSnapshot = await db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .where("status", "==", "published")
    .where("featured", "==", true)
    .orderBy("publishedAt", "desc")
    .limit(1)
    .get();

  if (!featuredSnapshot.empty) {
    const article = mapFirestoreDocToArticle(featuredSnapshot.docs[0]);
    if (article && article.status === "published") {
      const [withAuthor] = await attachAuthors([article]);
      return withAuthor ?? null;
    }
  }

  const latest = await getPublishedArticles({ limit: 1 });
  return latest[0] ?? null;
}

export async function getArticleBySlug(
  slug: string
): Promise<PublicArticle | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) {
    return null;
  }

  const db = requireConfiguredFirestore();
  const snapshot = await db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .where("status", "==", "published")
    .where("slug", "==", normalizedSlug)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  const article = mapFirestoreDocToArticle(snapshot.docs[0]);
  if (!article || article.status !== "published") {
    return null;
  }

  const [withAuthor] = await attachAuthors([article]);
  return withAuthor ?? null;
}

export async function getArticlesByCategory(
  categoryId: CategoryId,
  limit?: number
): Promise<PublicArticle[]> {
  return getPublishedArticles({ categoryId, limit });
}

export async function getRelatedArticles(
  article: Pick<PublicArticle, "id" | "categoryId" | "tags">,
  limit = 3
): Promise<PublicArticle[]> {
  const safeLimit = normalizeLimit(limit);
  const candidates = await getArticlesByCategory(
    article.categoryId,
    safeLimit + 4
  );

  const tagSet = new Set(article.tags.map((tag) => tag.toLowerCase()));

  return candidates
    .filter((candidate) => candidate.id !== article.id)
    .sort((a, b) => {
      const aMatches = a.tags.filter((t) => tagSet.has(t.toLowerCase())).length;
      const bMatches = b.tags.filter((t) => tagSet.has(t.toLowerCase())).length;
      return bMatches - aMatches;
    })
    .slice(0, safeLimit);
}

export async function getArticleById(id: string): Promise<PublicArticle | null> {
  const trimmedId = id.trim();
  if (!trimmedId) {
    return null;
  }

  const db = requireConfiguredFirestore();
  const snapshot = await db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .doc(trimmedId)
    .get();

  const article = mapFirestoreDocToArticle(snapshot);
  if (!article || article.status !== "published") {
    return null;
  }

  const [withAuthor] = await attachAuthors([article]);
  return withAuthor ?? null;
}

export async function getPublishedArticleSlugs(limit = 200): Promise<string[]> {
  if (!isFirebaseAdminConfigured()) {
    return [];
  }

  const db = getAdminFirestore();
  const snapshot = await db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .where("status", "==", "published")
    .orderBy("publishedAt", "desc")
    .limit(limit)
    .select("slug")
    .get();

  return snapshot.docs
    .map((doc) => doc.get("slug"))
    .filter((slug): slug is string => typeof slug === "string" && slug.length > 0);
}
