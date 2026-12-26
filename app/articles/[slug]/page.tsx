import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3 } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";
import { MarkdownContent } from "@/components/MarkdownContent";
import { findCategory } from "@/lib/categories";
import { extractMarkdownHeadings } from "@/lib/content/markdown";
import {
  getPublicArticleBySlug,
  getPublicArticleStaticSlugs,
  getPublicRelatedArticles,
} from "@/lib/content/publicContent";
import { slugifyTag } from "@/lib/content/tags";
import { buildAlternates, SITE_NAME, SITE_URL } from "@/lib/seo/constants";
import { buildArticleJsonLd } from "@/lib/seo/structuredData";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

function formatPublishedDate(date: Date | null): string {
  if (!date) return "Coming soon";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export async function generateStaticParams() {
  const slugs = await getPublicArticleStaticSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicArticleBySlug(slug);
  if (!article) return { title: "Article not found" };

  const canonicalPath = `/articles/${article.slug}`;
  const articleUrl = `${SITE_URL}${canonicalPath}`;
  const authorName = article.author?.name?.trim();
  const publishedTime = article.publishedAt
    ? article.publishedAt.toISOString()
    : undefined;
  const modifiedTime =
    article.source === "firebase" ? article.updatedAt.toISOString() : undefined;

  return {
    title: article.title,
    description: article.excerpt,
    keywords: article.tags.length > 0 ? article.tags : undefined,
    authors: authorName ? [{ name: authorName }] : undefined,
    alternates: buildAlternates(canonicalPath),
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url: articleUrl,
      title: article.title,
      description: article.excerpt,
      section: article.categoryId,
      publishedTime,
      modifiedTime,
      authors: authorName ? [authorName] : undefined,
      tags: article.tags.length > 0 ? article.tags : undefined,
      images: article.coverImage
        ? [{ url: article.coverImage, alt: article.coverAlt }]
        : undefined,
    },
    twitter: {
      card: article.coverImage ? "summary_large_image" : "summary",
      title: article.title,
      description: article.excerpt,
      ...(article.coverImage ? { images: [article.coverImage] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getPublicArticleBySlug(slug);
  if (!article) notFound();

  const tocSections = extractMarkdownHeadings(article.bodyMarkdown);
  const relatedArticles = await getPublicRelatedArticles(article, 3);
  const category = findCategory(article.categoryId);
  const readTimeLabel = `${article.readingTime} min read`;
  const formattedDate =
    article.source === "fallback"
      ? "Coming soon"
      : formatPublishedDate(article.publishedAt);

  return (
    <article className="article-page">
      <JsonLd data={buildArticleJsonLd(article)} />
      <div className="container article-container">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} /> Back to the journal
        </Link>
        <div className="article-heading">
          <span className="category-label">
            {category ? (
              <Link href={category.href}>{article.categoryId}</Link>
            ) : (
              article.categoryId
            )}{" "}
            <span>·</span> {readTimeLabel}
          </span>
          <h1>{article.title}</h1>
          <p className="article-deck">{article.excerpt}</p>
          <div className="article-byline">
            <span>By {article.author.name}</span>
            <span>{formattedDate}</span>
          </div>
          {article.tags.length > 0 && (
            <div className="tag-list article-tags" aria-label="Article topics">
              {article.tags.map((tag) => (
                <Link
                  key={`${article.slug}-${tag}`}
                  href={`/tags/${slugifyTag(tag)}`}
                  className="tag-pill"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="article-hero-image">
          <Image
            src={article.coverImage}
            alt={article.coverAlt}
            fill
            priority
            sizes="100vw"
            className="cover-image"
          />
        </div>
        <div className="article-body-layout">
          <aside className="article-aside">
            {tocSections.length > 0 && (
              <>
                <span>IN THIS ARTICLE</span>
                {tocSections.map((section) => (
                  <a href={`#${section.id}`} key={section.id}>
                    {section.text}
                  </a>
                ))}
              </>
            )}
            <div className="aside-note">
              <Clock3 size={15} /> {readTimeLabel}
            </div>
          </aside>
          <div className="article-body">
            {article.source === "fallback" && (
              <p className="article-opening">
                This article is part of the Spiral World Journal knowledge library. It is an introductory explanation designed to help readers build a clear foundation.
              </p>
            )}

            <MarkdownContent markdown={article.bodyMarkdown} />

            {article.references.length > 0 && (
              <section className="article-references">
                <h2>References &amp; Further Reading</h2>
                <ol>
                  {article.references.map((ref, index) => (
                    <li key={`${article.id}-ref-${index}`}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {ref.title}
                      </a>
                      {ref.publisher ? ` — ${ref.publisher}` : null}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {article.source === "fallback" && (
              <div className="editorial-note">
                <strong>Editorial note (sample fallback preview)</strong>
                <p>
                  This is an initial sample article layout displayed because Firebase is not configured. Before public launch, each article must be researched, fact-checked, expanded where needed and supplied with appropriate references.
                </p>
              </div>
            )}

            <Link href="/" className="back-link bottom-back">
              <ArrowLeft size={16} /> Return to all articles
            </Link>
          </div>
        </div>

        <section className="related-section" aria-labelledby="related-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">KEEP READING</span>
              <h2 id="related-heading">Related articles</h2>
            </div>
            <Link href="/archive" className="section-index filter-reset-link">
              View archive
            </Link>
          </div>

          {relatedArticles.length > 0 ? (
            <div className="article-grid">
              {relatedArticles.map((related, index) => (
                <ArticleCard
                  key={related.slug}
                  article={related}
                  indexLabel={String(index + 1).padStart(2, "0")}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state-box">
              <p>
                No related articles share this category or topic tags yet.{" "}
                <Link href="/archive" className="text-link">
                  Explore the archive
                </Link>{" "}
                to browse all guides.
              </p>
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
