import type { Metadata } from "next";
import {
  ArticleSearch,
  type SearchableArticle,
} from "@/components/ArticleSearch";
import { findCategory } from "@/lib/categories";
import {
  getAllPublicTags,
  getAllReadablePublicArticles,
} from "@/lib/content/publicContent";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Search",
  description:
    "Search Spiral World Journal articles by title, summary, category, or topic tag.",
  path: "/search",
  robots: {
    index: false,
    follow: true,
  },
});

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const [{ articles, isFallback }, tags] = await Promise.all([
    getAllReadablePublicArticles(),
    getAllPublicTags(),
  ]);

  const searchableArticles: SearchableArticle[] = articles.map((article) => {
    const category = findCategory(article.categoryId);
    return {
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      categoryId: article.categoryId,
      categoryFullName: category?.fullName ?? article.categoryId,
      readingTime: article.readingTime,
      coverImage: article.coverImage,
      tags: article.tags,
    };
  });

  return (
    <div className="container collection-page">
      <div className="collection-header">
        <span className="eyebrow">SEARCH THE JOURNAL</span>
        <h1>
          Find ideas, guides and <em>explanations.</em>
        </h1>
        <p className="collection-lead">
          Search across article titles, summaries, categories and topic tags.
        </p>
      </div>

      <ArticleSearch
        articles={searchableArticles}
        tags={tags}
        initialQuery={q ?? ""}
      />

      {isFallback && (
        <div className="editorial-note fallback-notice">
          <strong>Sample preview content</strong>
          <p>
            Search is currently indexing local starter sample articles because Firebase is not configured.
          </p>
        </div>
      )}
    </div>
  );
}
