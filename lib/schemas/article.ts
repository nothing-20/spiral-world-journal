import { z } from "zod";
import { CATEGORY_IDS } from "@/lib/categories";
import { STORAGE_PATHS } from "@/lib/firebase/collections";
import { isValidHttpUrl, SLUG_REGEX } from "@/lib/schemas/author";
import { ARTICLE_STATUSES } from "@/lib/types/article";

export const MAX_ARTICLE_BODY_LENGTH = 150_000;
export const MIN_PUBLISHED_BODY_LENGTH = 100;

export function isValidCoverImageValue(value: string): boolean {
  if (!value) return false;
  if (
    value.startsWith(`${STORAGE_PATHS.articleCovers}/`) ||
    value.startsWith(`${STORAGE_PATHS.articleContent}/`)
  ) {
    return !value.includes("..");
  }
  return isValidHttpUrl(value);
}

export const articleReferenceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Reference title is required")
    .max(200, "Reference title is too long"),
  url: z
    .string()
    .trim()
    .refine(isValidHttpUrl, "Reference URL must be a valid http(s) URL"),
  publisher: z.string().trim().max(120).optional(),
});

const baseArticleObjectSchema = z.object({
  id: z.string().trim().min(1, "Article ID is required"),
  title: z
    .string()
    .trim()
    .min(3, "Article title must be at least 3 characters")
    .max(180, "Article title must be at most 180 characters"),
  slug: z
    .string()
    .trim()
    .min(3, "Article slug must be at least 3 characters")
    .max(120, "Article slug must be at most 120 characters")
    .regex(
      SLUG_REGEX,
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  excerpt: z
    .string()
    .trim()
    .min(10, "Excerpt must be at least 10 characters")
    .max(400, "Excerpt must be at most 400 characters"),
  categoryId: z.enum(CATEGORY_IDS),
  tags: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Tag cannot be empty")
        .max(40, "Tag must be at most 40 characters")
    )
    .max(12, "Articles may have at most 12 tags"),
  bodyMarkdown: z
    .string()
    .trim()
    .min(1, "Article Markdown body is required")
    .max(
      MAX_ARTICLE_BODY_LENGTH,
      `Article body cannot exceed ${MAX_ARTICLE_BODY_LENGTH} characters`
    ),
  authorId: z.string().trim().min(1, "Author reference (authorId) is required"),
  coverImage: z
    .string()
    .trim()
    .refine(
      isValidCoverImageValue,
      "Cover image must be a valid http(s) URL or articles/covers/ storage path"
    ),
  coverAlt: z
    .string()
    .trim()
    .min(3, "Cover image alt text is required for accessibility")
    .max(240, "Cover alt text must be at most 240 characters"),
  imageCredit: z.string().trim().max(200, "Image credit is too long"),
  status: z.enum(ARTICLE_STATUSES),
  featured: z.boolean(),
  publishedAt: z.date().nullable(),
  updatedAt: z.date(),
  createdAt: z.date(),
  references: z.array(articleReferenceSchema).max(50),
  readingTime: z
    .number()
    .int("Reading time must be a whole number of minutes")
    .min(1, "Reading time must be at least 1 minute")
    .max(120, "Reading time must be at most 120 minutes"),
  seoTitle: z
    .string()
    .trim()
    .max(180, "SEO title must be at most 180 characters")
    .optional(),
  metaDescription: z
    .string()
    .trim()
    .max(320, "Meta description must be at most 320 characters")
    .optional(),
});

function validatePublishedConstraints(
  data: { status: (typeof ARTICLE_STATUSES)[number]; publishedAt: Date | null; bodyMarkdown: string },
  ctx: z.RefinementCtx
) {
  if (data.status === "published") {
    if (!data.publishedAt) {
      ctx.addIssue({
        code: "custom",
        path: ["publishedAt"],
        message: "Published articles must have a valid publishedAt timestamp",
      });
    }
    if (data.bodyMarkdown.length < MIN_PUBLISHED_BODY_LENGTH) {
      ctx.addIssue({
        code: "custom",
        path: ["bodyMarkdown"],
        message: `Published articles must contain at least ${MIN_PUBLISHED_BODY_LENGTH} characters`,
      });
    }
  }
}

export const articleSchema = baseArticleObjectSchema.superRefine(
  validatePublishedConstraints
);

export const createArticleInputSchema = baseArticleObjectSchema
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .superRefine(validatePublishedConstraints);

export const updateDraftArticleInputSchema = baseArticleObjectSchema
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
    publishedAt: true,
    status: true,
  })
  .extend({
    status: z.literal("draft").default("draft"),
  });

export type ArticleSchemaInput = z.infer<typeof articleSchema>;
export type CreateArticleInput = z.infer<typeof createArticleInputSchema>;
export type UpdateDraftArticleInput = z.infer<typeof updateDraftArticleInputSchema>;
