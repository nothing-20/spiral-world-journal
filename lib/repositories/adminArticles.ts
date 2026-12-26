import "server-only";

import { Timestamp } from "firebase-admin/firestore";
import { requireAdminSession, type AdminSession } from "@/lib/auth/admin";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { FIRESTORE_COLLECTIONS } from "@/lib/firebase/collections";
import { mapFirestoreDocToArticle, mapFirestoreDocToAuthor } from "@/lib/firebase/mappers";
import {
  DEFAULT_EDITORIAL_AUTHOR,
  getAuthorsByIds,
} from "@/lib/repositories/authors";
import {
  createArticleInputSchema,
  updateDraftArticleInputSchema,
  type CreateArticleInput,
  type UpdateDraftArticleInput,
} from "@/lib/schemas/article";
import { SLUG_REGEX } from "@/lib/schemas/author";
import type { Article, ArticleStatus } from "@/lib/types/article";
import type { Author } from "@/lib/types/author";

export class SlugAlreadyExistsError extends Error {
  constructor(slug: string) {
    super(`An article with slug "${slug}" already exists.`);
    this.name = "SlugAlreadyExistsError";
  }
}

export class ArticleNotFoundError extends Error {
  constructor(id: string) {
    super(`Article "${id}" was not found.`);
    this.name = "ArticleNotFoundError";
  }
}

export class DraftOnlyModificationError extends Error {
  constructor(status: ArticleStatus) {
    super(
      `Only draft articles may be modified in this phase (current status: "${status}").`
    );
    this.name = "DraftOnlyModificationError";
  }
}

export class InvalidAuthorReferenceError extends Error {
  constructor(authorId: string) {
    super(`Referenced author "${authorId}" does not exist.`);
    this.name = "InvalidAuthorReferenceError";
  }
}

export class AlreadyPublishedError extends Error {
  constructor(id: string) {
    super(`Article "${id}" is already published.`);
    this.name = "AlreadyPublishedError";
  }
}

export class InvalidPublishTransitionError extends Error {
  constructor(status: string) {
    super(
      `Only draft articles can be published (current status: "${status}").`
    );
    this.name = "InvalidPublishTransitionError";
  }
}

export class PublishValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PublishValidationError";
  }
}

export class PublishConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PublishConflictError";
  }
}

export interface AdminArticleListItem extends Article {
  authorName: string;
}

function assertAdminContext(session: AdminSession) {
  if (!session.uid || !session.email) {
    throw new Error("A verified AdminSession is required.");
  }
}

async function assertAuthorExists(authorId: string): Promise<void> {
  const db = getAdminFirestore();
  const snap = await db
    .collection(FIRESTORE_COLLECTIONS.authors)
    .doc(authorId.trim())
    .get();
  if (!snap.exists) {
    throw new InvalidAuthorReferenceError(authorId);
  }
}

export async function listAdminAuthors(): Promise<Author[]> {
  await requireAdminSession();

  const db = getAdminFirestore();
  const snapshot = await db
    .collection(FIRESTORE_COLLECTIONS.authors)
    .orderBy("name", "asc")
    .get();

  return snapshot.docs
    .map(mapFirestoreDocToAuthor)
    .filter((author): author is Author => author !== null);
}

export async function listAdminArticles(options?: {
  status?: ArticleStatus;
  search?: string;
  limit?: number;
}): Promise<AdminArticleListItem[]> {
  await requireAdminSession();

  const db = getAdminFirestore();
  const maxLimit = Math.min(Math.max(options?.limit ?? 100, 1), 200);
  const snapshot = await db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .orderBy("updatedAt", "desc")
    .limit(maxLimit)
    .get();

  const articles = snapshot.docs
    .map(mapFirestoreDocToArticle)
    .filter((article): article is Article => article !== null);

  const authorMap = await getAuthorsByIds(
    articles.map((article) => article.authorId)
  );

  const normalizedSearch = options?.search?.trim().toLowerCase() ?? "";

  return articles
    .filter((article) => {
      if (options?.status && article.status !== options.status) {
        return false;
      }
      if (!normalizedSearch) {
        return true;
      }
      return (
        article.title.toLowerCase().includes(normalizedSearch) ||
        article.slug.toLowerCase().includes(normalizedSearch)
      );
    })
    .map((article) => ({
      ...article,
      authorName:
        authorMap.get(article.authorId)?.name ?? DEFAULT_EDITORIAL_AUTHOR.name,
    }));
}

export async function isArticleSlugAvailable(
  slug: string,
  excludeArticleId?: string
): Promise<boolean> {
  await requireAdminSession();

  const normalizedSlug = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(normalizedSlug)) {
    return false;
  }

  const db = getAdminFirestore();
  const reservationSnap = await db
    .collection(FIRESTORE_COLLECTIONS.slugReservations)
    .doc(normalizedSlug)
    .get();

  if (reservationSnap.exists) {
    const reservedId = reservationSnap.get("articleId");
    if (!excludeArticleId || reservedId !== excludeArticleId) {
      return false;
    }
  }

  const articlesSnap = await db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .where("slug", "==", normalizedSlug)
    .limit(2)
    .get();

  for (const doc of articlesSnap.docs) {
    if (!excludeArticleId || doc.id !== excludeArticleId) {
      return false;
    }
  }

  return true;
}

export async function getAdminArticleById(
  id: string
): Promise<Article | null> {
  await requireAdminSession();

  const db = getAdminFirestore();
  const snapshot = await db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .doc(id.trim())
    .get();

  return mapFirestoreDocToArticle(snapshot);
}

/**
 * Reserves a unique slug in `slugReservations/{slug}` and creates the article
 * atomically in a single Firestore transaction. For use in future Phase 3+ admin APIs.
 */
function cleanReferencesForFirestore(
  references: CreateArticleInput["references"]
): CreateArticleInput["references"] {
  return references.map((ref) => ({
    title: ref.title,
    url: ref.url,
    ...(ref.publisher ? { publisher: ref.publisher } : {}),
  }));
}

function normalizeCoverImageForStorage(value: string): string {
  const bucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim();
  if (!bucket) return value;
  const prefix = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/`;
  if (!value.startsWith(prefix)) return value;
  try {
    const rest = value.slice(prefix.length).split("?")[0];
    const decoded = decodeURIComponent(rest);
    if (decoded.startsWith("articles/covers/") || decoded.startsWith("articles/content/")) {
      return decoded;
    }
  } catch {
    return value;
  }
  return value;
}

export async function createArticleWithSlugReservation(
  input: CreateArticleInput
): Promise<Article> {
  const session = await requireAdminSession();
  assertAdminContext(session);

  const validated = createArticleInputSchema.parse({
    ...input,
    coverImage: normalizeCoverImageForStorage(input.coverImage),
  });
  await assertAuthorExists(validated.authorId);

  const db = getAdminFirestore();
  const articleRef = db.collection(FIRESTORE_COLLECTIONS.articles).doc();
  const slugRef = db
    .collection(FIRESTORE_COLLECTIONS.slugReservations)
    .doc(validated.slug);

  const now = new Date();
  const nowTimestamp = Timestamp.fromDate(now);
  const publishedTimestamp = validated.publishedAt
    ? Timestamp.fromDate(validated.publishedAt)
    : null;

  const cleanRefs = cleanReferencesForFirestore(validated.references);
  const docPayload: Record<string, unknown> = {
    title: validated.title,
    slug: validated.slug,
    excerpt: validated.excerpt,
    categoryId: validated.categoryId,
    tags: validated.tags,
    bodyMarkdown: validated.bodyMarkdown,
    authorId: validated.authorId,
    coverImage: validated.coverImage,
    coverAlt: validated.coverAlt,
    imageCredit: validated.imageCredit,
    status: validated.status,
    featured: validated.featured,
    publishedAt: publishedTimestamp,
    references: cleanRefs,
    readingTime: validated.readingTime,
    createdAt: nowTimestamp,
    updatedAt: nowTimestamp,
  };
  if (validated.seoTitle) {
    docPayload.seoTitle = validated.seoTitle;
  }
  if (validated.metaDescription) {
    docPayload.metaDescription = validated.metaDescription;
  }

  await db.runTransaction(async (tx) => {
    const existingReservation = await tx.get(slugRef);
    if (existingReservation.exists) {
      throw new SlugAlreadyExistsError(validated.slug);
    }

    const existingSlugQuery = await tx.get(
      db
        .collection(FIRESTORE_COLLECTIONS.articles)
        .where("slug", "==", validated.slug)
        .limit(1)
    );
    if (!existingSlugQuery.empty) {
      throw new SlugAlreadyExistsError(validated.slug);
    }

    tx.set(slugRef, {
      slug: validated.slug,
      articleId: articleRef.id,
      createdAt: nowTimestamp,
    });

    tx.set(articleRef, docPayload);
  });

  return {
    id: articleRef.id,
    ...validated,
    references: cleanRefs,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateAdminDraftArticle(
  id: string,
  input: UpdateDraftArticleInput
): Promise<Article> {
  const session = await requireAdminSession();
  assertAdminContext(session);

  const trimmedId = id.trim();
  if (!trimmedId) {
    throw new ArticleNotFoundError(id);
  }

  const validated = updateDraftArticleInputSchema.parse({
    ...input,
    coverImage: normalizeCoverImageForStorage(input.coverImage),
  });
  await assertAuthorExists(validated.authorId);

  const db = getAdminFirestore();
  const articleRef = db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .doc(trimmedId);
  const now = new Date();
  const nowTimestamp = Timestamp.fromDate(now);
  const cleanRefs = cleanReferencesForFirestore(validated.references);

  let createdAt = now;
  let publishedAt: Date | null = null;

  await db.runTransaction(async (tx) => {
    const existingSnap = await tx.get(articleRef);
    if (!existingSnap.exists) {
      throw new ArticleNotFoundError(trimmedId);
    }

    const existing = mapFirestoreDocToArticle(existingSnap);
    if (!existing) {
      throw new ArticleNotFoundError(trimmedId);
    }

    if (existing.status !== "draft") {
      throw new DraftOnlyModificationError(existing.status);
    }

    createdAt = existing.createdAt;
    publishedAt = existing.publishedAt;

    if (validated.slug !== existing.slug) {
      const newSlugRef = db
        .collection(FIRESTORE_COLLECTIONS.slugReservations)
        .doc(validated.slug);
      const oldSlugRef = db
        .collection(FIRESTORE_COLLECTIONS.slugReservations)
        .doc(existing.slug);

      const [newSlugSnap, oldSlugSnap, duplicateSlugQuery] = await Promise.all([
        tx.get(newSlugRef),
        tx.get(oldSlugRef),
        tx.get(
          db
            .collection(FIRESTORE_COLLECTIONS.articles)
            .where("slug", "==", validated.slug)
            .limit(2)
        ),
      ]);

      if (
        newSlugSnap.exists &&
        newSlugSnap.get("articleId") !== trimmedId
      ) {
        throw new SlugAlreadyExistsError(validated.slug);
      }

      const conflictingDoc = duplicateSlugQuery.docs.find(
        (doc) => doc.id !== trimmedId
      );
      if (conflictingDoc) {
        throw new SlugAlreadyExistsError(validated.slug);
      }

      if (oldSlugSnap.exists && oldSlugSnap.get("articleId") === trimmedId) {
        tx.delete(oldSlugRef);
      }

      tx.set(newSlugRef, {
        slug: validated.slug,
        articleId: trimmedId,
        createdAt: nowTimestamp,
      });
    }

    const updatePayload: Record<string, unknown> = {
      title: validated.title,
      slug: validated.slug,
      excerpt: validated.excerpt,
      categoryId: validated.categoryId,
      tags: validated.tags,
      bodyMarkdown: validated.bodyMarkdown,
      authorId: validated.authorId,
      coverImage: validated.coverImage,
      coverAlt: validated.coverAlt,
      imageCredit: validated.imageCredit,
      status: "draft",
      featured: validated.featured,
      publishedAt: publishedAt ? Timestamp.fromDate(publishedAt) : null,
      references: cleanRefs,
      readingTime: validated.readingTime,
      updatedAt: nowTimestamp,
    };

    if (validated.seoTitle) {
      updatePayload.seoTitle = validated.seoTitle;
    } else {
      updatePayload.seoTitle = "";
    }
    if (validated.metaDescription) {
      updatePayload.metaDescription = validated.metaDescription;
    } else {
      updatePayload.metaDescription = "";
    }

    tx.update(articleRef, updatePayload);
  });

    return {
      id: trimmedId,
      ...validated,
      references: cleanRefs,
      status: "draft",
      publishedAt,
      createdAt,
      updatedAt: now,
    };
}

export async function publishAdminDraftArticle(id: string): Promise<Article> {
  const session = await requireAdminSession();
  assertAdminContext(session);

  const trimmedId = id.trim();
  if (!trimmedId) {
    throw new ArticleNotFoundError(id);
  }

  const db = getAdminFirestore();
  const articleRef = db
    .collection(FIRESTORE_COLLECTIONS.articles)
    .doc(trimmedId);
  const now = new Date();
  const nowTimestamp = Timestamp.fromDate(now);

  let publishedArticle: Article | null = null;

  await db.runTransaction(async (tx) => {
    const existingSnap = await tx.get(articleRef);
    if (!existingSnap.exists) {
      throw new ArticleNotFoundError(trimmedId);
    }

    const raw = existingSnap.data();
    const rawStatus = typeof raw?.status === "string" ? raw.status : "unknown";
    if (rawStatus === "published") {
      throw new AlreadyPublishedError(trimmedId);
    }
    if (rawStatus !== "draft") {
      throw new InvalidPublishTransitionError(rawStatus);
    }

    const existing = mapFirestoreDocToArticle(existingSnap);
    if (!existing) {
      throw new PublishValidationError(
        "Draft article failed schema validation and cannot be published."
      );
    }

    if (!SLUG_REGEX.test(existing.slug)) {
      throw new PublishValidationError(
        "Article slug is invalid and cannot be published."
      );
    }

    const slugRef = db
      .collection(FIRESTORE_COLLECTIONS.slugReservations)
      .doc(existing.slug);
    const authorRef = db
      .collection(FIRESTORE_COLLECTIONS.authors)
      .doc(existing.authorId);

    const [slugSnap, duplicateSlugQuery, authorSnap] = await Promise.all([
      tx.get(slugRef),
      tx.get(
        db
          .collection(FIRESTORE_COLLECTIONS.articles)
          .where("slug", "==", existing.slug)
          .limit(2)
      ),
      tx.get(authorRef),
    ]);

    if (!slugSnap.exists || slugSnap.get("articleId") !== trimmedId) {
      throw new PublishConflictError(
        `Slug reservation for "${existing.slug}" is missing or owned by another article.`
      );
    }

    const conflictingDoc = duplicateSlugQuery.docs.find(
      (doc) => doc.id !== trimmedId
    );
    if (conflictingDoc) {
      throw new PublishConflictError(
        `Slug "${existing.slug}" is already used by another article.`
      );
    }

    if (!authorSnap.exists || !mapFirestoreDocToAuthor(authorSnap)) {
      throw new InvalidAuthorReferenceError(existing.authorId);
    }

    const rawCoverImage =
      typeof raw?.coverImage === "string"
        ? normalizeCoverImageForStorage(raw.coverImage)
        : "";
    const publishValidation = createArticleInputSchema.safeParse({
      title: existing.title,
      slug: existing.slug,
      excerpt: existing.excerpt,
      categoryId: existing.categoryId,
      tags: existing.tags,
      bodyMarkdown: existing.bodyMarkdown,
      authorId: existing.authorId,
      coverImage: rawCoverImage,
      coverAlt: existing.coverAlt,
      imageCredit: existing.imageCredit,
      status: "published",
      featured: existing.featured,
      publishedAt: now,
      references: existing.references,
      readingTime: existing.readingTime,
      seoTitle: existing.seoTitle,
      metaDescription: existing.metaDescription,
    });

    if (!publishValidation.success) {
      throw new PublishValidationError(
        publishValidation.error.issues[0]?.message ??
          "Article does not meet publication requirements."
      );
    }

    tx.update(articleRef, {
      status: "published",
      publishedAt: nowTimestamp,
      updatedAt: nowTimestamp,
    });

    publishedArticle = {
      ...existing,
      status: "published",
      publishedAt: now,
      updatedAt: now,
    };
  });

  if (!publishedArticle) {
    throw new PublishValidationError("Unable to publish article.");
  }

  return publishedArticle;
}
