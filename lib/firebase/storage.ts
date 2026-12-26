import { z } from "zod";
import { STORAGE_PATHS } from "@/lib/firebase/collections";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const SAFE_FILENAME_CHARS = /[^a-z0-9._-]+/g;
const SAFE_SEGMENT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const imageUploadMetaSchema = z.object({
  filename: z
    .string()
    .trim()
    .min(1, "Filename is required")
    .max(180, "Filename is too long"),
  contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES, {
    error: "Only JPEG, PNG, WebP, and AVIF images are permitted",
  }),
  sizeBytes: z
    .number()
    .int()
    .positive("Image file must not be empty")
    .max(
      MAX_IMAGE_UPLOAD_BYTES,
      `Image file must not exceed ${MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024)} MB`
    ),
});

export type ImageUploadMeta = z.infer<typeof imageUploadMetaSchema>;

export function sanitizeStorageFilename(filename: string): string {
  const cleaned = filename
    .trim()
    .toLowerCase()
    .replace(SAFE_FILENAME_CHARS, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return cleaned || "image";
}

function assertSafeSlugSegment(slug: string, label: string): string {
  const normalized = slug.trim().toLowerCase();
  if (!SAFE_SEGMENT.test(normalized)) {
    throw new Error(`Invalid ${label} slug for storage path: "${slug}"`);
  }
  return normalized;
}

export function buildArticleCoverPath(
  articleSlug: string,
  filename: string
): string {
  const safeSlug = assertSafeSlugSegment(articleSlug, "article");
  const safeFile = sanitizeStorageFilename(filename);
  return `${STORAGE_PATHS.articleCovers}/${safeSlug}/${safeFile}`;
}

export function buildArticleContentPath(
  articleSlug: string,
  filename: string
): string {
  const safeSlug = assertSafeSlugSegment(articleSlug, "article");
  const safeFile = sanitizeStorageFilename(filename);
  return `${STORAGE_PATHS.articleContent}/${safeSlug}/${safeFile}`;
}

export function buildAuthorProfilePath(
  authorSlug: string,
  filename: string
): string {
  const safeSlug = assertSafeSlugSegment(authorSlug, "author");
  const safeFile = sanitizeStorageFilename(filename);
  return `${STORAGE_PATHS.authorProfiles}/${safeSlug}/${safeFile}`;
}
