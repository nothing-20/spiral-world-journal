import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { CATEGORIES, findCategory } from "@/lib/categories";
import { getPublicArticlesByCategory } from "@/lib/content/publicContent";
import { SITE_NAME } from "@/lib/seo/constants";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 60;

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = findCategory(slug);
  if (!category) {
    return { title: "Category not found" };
  }

  return buildStaticPageMetadata({
    title: category.fullName,
    description: `${category.description} Explore ${category.fullName} articles on ${SITE_NAME}.`,
    path: `/categories/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = findCategory(slug);
  if (!category) {
    notFound();
  }

  const categoryIndex = CATEGORIES.findIndex((item) => item.id === category.id);
  const { articles, isFallback } = await getPublicArticlesByCategory(category.id);

  return (
    <div className="container collection-page">
      <Link href="/" className="back-link">
        <ArrowLeft size={16} /> Back to the journal
      </Link>

      <div className="collection-header">
        <span className="eyebrow">
          {String(categoryIndex + 1).padStart(2, "0")} — CATEGORY
        </span>
        <h1>{category.fullName}</h1>
        <p className="collection-lead">{category.description}</p>
        <div className="collection-meta">
          <span>{category.topics}</span>
          <span>
            {articles.length} {articles.length === 1 ? "article" : "articles"}
          </span>
        </div>
      </div>

      {articles.length > 0 ? (
        <div className="article-grid">
          {articles.map((article, index) => (
            <ArticleCard
              key={article.slug}
              article={article}
              indexLabel={String(index + 1).padStart(2, "0")}
              headingLevel="h2"
            />
          ))}
        </div>
      ) : (
        <div className="empty-state-box">
          <h2>No articles published in this category yet</h2>
          <p>
            Articles in {category.fullName} will appear here once published.
          </p>
          <div className="empty-state-actions">
            <Link href="/archive" className="button button-dark">
              Browse the archive
            </Link>
          </div>
        </div>
      )}

      {isFallback && (
        <div className="editorial-note fallback-notice">
          <strong>Sample preview content</strong>
          <p>
            Firebase is not configured in this environment, so local starter sample articles are shown for preview only.
          </p>
        </div>
      )}
    </div>
  );
}
