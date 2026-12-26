import type { Timestamp } from "firebase-admin/firestore";
import type { CategoryId } from "@/lib/categories";
import type { Author } from "@/lib/types/author";

export const ARTICLE_STATUSES = ["draft", "published", "archived"] as const;

export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];

export interface ArticleReference {
  title: string;
  url: string;
  publisher?: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  categoryId: CategoryId;
  tags: string[];
  bodyMarkdown: string;
  authorId: string;
  coverImage: string;
  coverAlt: string;
  imageCredit: string;
  status: ArticleStatus;
  featured: boolean;
  publishedAt: Date | null;
  updatedAt: Date;
  createdAt: Date;
  references: ArticleReference[];
  readingTime: number;
  seoTitle?: string;
  metaDescription?: string;
}

export interface FirestoreArticleDocument {
  title: string;
  slug: string;
  excerpt: string;
  categoryId: CategoryId;
  tags: string[];
  bodyMarkdown: string;
  authorId: string;
  coverImage: string;
  coverAlt: string;
  imageCredit: string;
  status: ArticleStatus;
  featured: boolean;
  publishedAt: Timestamp | null;
  updatedAt: Timestamp;
  createdAt: Timestamp;
  references: ArticleReference[];
  readingTime: number;
  seoTitle?: string;
  metaDescription?: string;
}

export interface SlugReservation {
  slug: string;
  articleId: string;
  createdAt: Date;
}

export type ContentSource = "firebase" | "fallback";

export interface PublicArticle extends Article {
  source: ContentSource;
  author: Pick<Author, "id" | "name" | "slug" | "role" | "profileImage">;
}
