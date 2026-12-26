import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { findCategory } from "@/lib/categories";
import { getAllReadablePublicArticles } from "@/lib/content/publicContent";
import { slugifyTag } from "@/lib/content/tags";
import { buildStaticPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 60;

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Archive",
  description:
    "Chronological archive of all guides and explanations published on Spiral World Journal.",
  path: "/archive",
});

function formatArchiveDate(date: Date | null): string {
  if (!date) return "Date pending";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default async function ArchivePage() {
  const { articles, isFallback } = await getAllReadablePublicArticles();

  const sortedArticles = [...articles].sort((a, b) => {
    const aTime = a.publishedAt?.getTime() ?? null;
    const bTime = b.publishedAt?.getTime() ?? null;
    if (aTime !== null && bTime !== null) return bTime - aTime;
    if (aTime !== null) return -1;
    if (bTime !== null) return 1;
    return 0;
  });

  return (
    <div className="container collection-page">
      <div className="collection-header">
        <span className="eyebrow">COMPLETE INDEX</span>
        <h1>
          The journal <em>archive.</em>
        </h1>
        <p className="collection-lead">
          A chronological index of guides and explanations across technology, science and education.
        </p>
        <div className="collection-meta">
          <span>
            {sortedArticles.length}{" "}
            {sortedArticles.length === 1 ? "entry" : "entries"}
          </span>
          <Link href="/search" className="text-link">
            Search the journal <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      {sortedArticles.length > 0 ? (
        <ol className="archive-list">
          {sortedArticles.map((article, index) => {
            const category = findCategory(article.categoryId);
            const dateLabel =
              article.source === "fallback"
                ? "Sample preview (date pending)"
                : formatArchiveDate(article.publishedAt);

            return (
              <li key={article.slug} className="archive-item">
                <div className="archive-item-index">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="archive-item-main">
                  <div className="archive-item-meta">
                    {category ? (
                      <Link
                        href={category.href}
                        className="category-label archive-category-link"
                      >
                        {category.fullName}
                      </Link>
                    ) : (
                      <span className="category-label">{article.categoryId}</span>
                    )}
                    <span className="archive-date">{dateLabel}</span>
                    <span className="archive-read-time">
                      {article.readingTime} min read
                    </span>
                  </div>
                  <h2>
                    <Link href={`/articles/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h2>
                  <p>{article.excerpt}</p>
                  {article.tags.length > 0 && (
                    <div className="tag-list archive-tags">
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
                <Link
                  href={`/articles/${article.slug}`}
                  className="archive-item-link"
                  aria-label={`Read ${article.title}`}
                >
                  Read <ArrowUpRight size={15} />
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="empty-state-box">
          <h2>No published articles in the archive yet</h2>
          <p>Published articles will appear here in chronological order.</p>
        </div>
      )}

      {isFallback && (
        <div className="editorial-note fallback-notice">
          <strong>Sample preview content</strong>
          <p>
            Firebase is not configured in this environment, so local starter sample articles are shown without fabricated publication dates.
          </p>
        </div>
      )}
    </div>
  );
}
