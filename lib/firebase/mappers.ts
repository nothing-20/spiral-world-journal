import "server-only";

import { Timestamp, type DocumentSnapshot } from "firebase-admin/firestore";
import { articleSchema } from "@/lib/schemas/article";
import { authorSchema } from "@/lib/schemas/author";
import type { Article } from "@/lib/types/article";
import type { Author } from "@/lib/types/author";

export function timestampToDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  return null;
}

export function resolveStorageMediaUrl(value: string): string {
  if (!value) return value;
  if (value.startsWith("https://") || value.startsWith("http://")) {
    return value;
  }
  const bucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim();
  if (!bucket) {
    return value;
  }
  const encodedPath = encodeURIComponent(value);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}?alt=media`;
}

export function mapFirestoreDocToArticle(doc: DocumentSnapshot): Article | null {
  if (!doc.exists) return null;
  const raw = doc.data();
  if (!raw) return null;

  const candidate = {
    id: doc.id,
    title: raw.title,
    slug: raw.slug,
    excerpt: raw.excerpt,
    categoryId: raw.categoryId,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    bodyMarkdown: raw.bodyMarkdown,
    authorId: raw.authorId,
    coverImage: raw.coverImage,
    coverAlt: raw.coverAlt,
    imageCredit: typeof raw.imageCredit === "string" ? raw.imageCredit : "",
    status: raw.status,
    featured: Boolean(raw.featured),
    publishedAt: timestampToDate(raw.publishedAt),
    updatedAt: timestampToDate(raw.updatedAt),
    createdAt: timestampToDate(raw.createdAt),
    references: Array.isArray(raw.references) ? raw.references : [],
    readingTime: raw.readingTime,
    ...(typeof raw.seoTitle === "string" && raw.seoTitle.trim()
      ? { seoTitle: raw.seoTitle.trim() }
      : {}),
    ...(typeof raw.metaDescription === "string" && raw.metaDescription.trim()
      ? { metaDescription: raw.metaDescription.trim() }
      : {}),
  };

  const parsed = articleSchema.safeParse(candidate);
  if (!parsed.success) {
    console.warn(
      `[Firestore] Skipping invalid article document "${doc.id}":`,
      parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
    );
    return null;
  }

  return {
    ...parsed.data,
    coverImage: resolveStorageMediaUrl(parsed.data.coverImage),
  };
}

export function mapFirestoreDocToAuthor(doc: DocumentSnapshot): Author | null {
  if (!doc.exists) return null;
  const raw = doc.data();
  if (!raw) return null;

  const candidate = {
    id: doc.id,
    name: raw.name,
    slug: raw.slug,
    bio: raw.bio,
    profileImage: typeof raw.profileImage === "string" ? raw.profileImage : "",
    role: raw.role,
  };

  const parsed = authorSchema.safeParse(candidate);
  if (!parsed.success) {
    console.warn(
      `[Firestore] Skipping invalid author document "${doc.id}":`,
      parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
    );
    return null;
  }

  return {
    ...parsed.data,
    profileImage: resolveStorageMediaUrl(parsed.data.profileImage),
  };
}
