import { revalidatePath } from "next/cache";
import { findCategory } from "@/lib/categories";
import { slugifyTag } from "@/lib/content/tags";
import type { Article } from "@/lib/types/article";

export function revalidatePublishedArticlePaths(
  article: Pick<Article, "slug" | "categoryId" | "tags">
): string[] {
  const paths = new Set<string>([
    "/",
    "/archive",
    "/search",
    "/sitemap.xml",
    "/feed.xml",
    `/articles/${article.slug}`,
  ]);

  const category = findCategory(article.categoryId);
  if (category) {
    paths.add(`/categories/${category.slug}`);
  }

  for (const tag of article.tags) {
    const tagSlug = slugifyTag(tag);
    if (tagSlug) {
      paths.add(`/tags/${tagSlug}`);
    }
  }

  const ordered = Array.from(paths);
  for (const path of ordered) {
    revalidatePath(path);
  }

  return ordered;
}
