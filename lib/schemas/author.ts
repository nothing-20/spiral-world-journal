import { z } from "zod";
import { STORAGE_PATHS } from "@/lib/firebase/collections";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidProfileImageValue(value: string): boolean {
  if (!value) return true;
  if (value.startsWith(`${STORAGE_PATHS.authorProfiles}/`)) {
    return !value.includes("..");
  }
  return isValidHttpUrl(value);
}

export const authorSchema = z.object({
  id: z.string().trim().min(1, "Author ID is required"),
  name: z
    .string()
    .trim()
    .min(2, "Author name must be at least 2 characters")
    .max(100, "Author name must be at most 100 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Author slug is required")
    .max(100, "Author slug is too long")
    .regex(SLUG_REGEX, "Author slug must use lowercase letters, numbers, and hyphens"),
  bio: z
    .string()
    .trim()
    .min(10, "Author bio must be at least 10 characters")
    .max(600, "Author bio must be at most 600 characters"),
  profileImage: z
    .string()
    .trim()
    .refine(
      isValidProfileImageValue,
      "Profile image must be a valid URL or authors/profiles/ storage path"
    ),
  role: z
    .string()
    .trim()
    .min(2, "Author role is required")
    .max(100, "Author role is too long"),
});

export const createAuthorInputSchema = authorSchema.omit({ id: true });

export type AuthorSchemaInput = z.infer<typeof authorSchema>;
