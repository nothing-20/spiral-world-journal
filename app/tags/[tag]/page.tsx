import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import {
  getAllPublicTags,
  getPublicArticlesByTag,
} from "@/lib/content/publicContent";
import { SITE_NAME } from "@/lib/seo/constants";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 60;

type TagPageProps = {
  params: Promise<{ tag: string }>;
};

export async function generateStaticParams() {
  const tags = await getAllPublicTags();
  return tags.map((tag) => ({ tag: tag.slug }));
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const { tagName, tagSlug, articles } = await getPublicArticlesByTag(tag);

  if (!tagName || articles.length === 0) {
    return { title: "Topic not found" };
  }

  return buildStaticPageMetadata({
    title: `${tagName} Articles`,
    description: `Explore articles tagged with ${tagName} on ${SITE_NAME}.`,
    path: `/tags/${tagSlug}`,
  });
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const { tagName, articles, isFallback } = await getPublicArticlesByTag(tag);

  if (!tagName || articles.length === 0) {
    notFound();
  }

  return (
    <div className="container collection-page">
      <Link href="/search" className="back-link">
        <ArrowLeft size={16} /> Back to search &amp; topics
      </Link>

      <div className="collection-header">
        <span className="eyebrow">TOPIC TAG</span>
        <h1>{tagName}</h1>
        <p className="collection-lead">
          {articles.length} {articles.length === 1 ? "article" : "articles"}{" "}
          covering {tagName}.
        </p>
      </div>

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
