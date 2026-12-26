"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { ArticleCard, type ArticleCardItem } from "@/components/ArticleCard";

export interface SearchableArticle extends ArticleCardItem {
  categoryFullName: string;
  tags: string[];
}

export interface SearchTagItem {
  name: string;
  slug: string;
  count: number;
}

type ArticleSearchProps = {
  articles: SearchableArticle[];
  tags: SearchTagItem[];
  initialQuery?: string;
};

export function ArticleSearch({
  articles,
  tags,
  initialQuery = "",
}: ArticleSearchProps) {
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  const normalizedTerms = useMemo(() => {
    return query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
  }, [query]);

  const matchingArticles = useMemo(() => {
    if (normalizedTerms.length === 0) {
      return articles;
    }

    return articles.filter((article) => {
      const searchableText = [
        article.title,
        article.excerpt,
        article.categoryId,
        article.categoryFullName,
        ...article.tags,
      ]
        .join(" ")
        .toLowerCase();

      return normalizedTerms.every((term) => searchableText.includes(term));
    });
  }, [articles, normalizedTerms]);

  function handleClear() {
    setQuery("");
    inputRef.current?.focus();
  }

  const hasQuery = normalizedTerms.length > 0;

  return (
    <div className="search-experience">
      <form
        role="search"
        className="search-form"
        onSubmit={(event) => event.preventDefault()}
      >
        <label htmlFor="journal-search-input" className="sr-only">
          Search articles by title, description, category, or tag
        </label>
        <div className="search-input-wrap">
          <Search className="search-input-icon" size={18} aria-hidden="true" />
          <input
            ref={inputRef}
            id="journal-search-input"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                handleClear();
              }
            }}
            placeholder="Search by title, topic, category, or tag..."
            className="search-input"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="search-clear-btn"
              aria-label="Clear search"
            >
              <X size={15} aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </form>

      {tags.length > 0 && (
        <div className="search-topics" aria-label="Popular topics">
          <span className="search-topics-label">Topics:</span>
          <div className="tag-list">
            {tags.slice(0, 8).map((tag) => (
              <Link
                key={tag.slug}
                href={`/tags/${tag.slug}`}
                className="tag-pill"
              >
                {tag.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="search-status" aria-live="polite">
        {hasQuery ? (
          <span>
            Showing <strong>{matchingArticles.length}</strong>{" "}
            {matchingArticles.length === 1 ? "article" : "articles"} for &ldquo;
            {query.trim()}&rdquo;
          </span>
        ) : (
          <span>
            Showing all <strong>{articles.length}</strong>{" "}
            {articles.length === 1 ? "article" : "articles"}
          </span>
        )}
      </div>

      {matchingArticles.length > 0 ? (
        <div className="article-grid">
          {matchingArticles.map((article, index) => (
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
          <h2>No matching articles found</h2>
          <p>
            No articles matched &ldquo;{query.trim()}&rdquo;. Try a broader
            keyword such as a category name (Technology, Science, Education) or
            clear your search to view all articles.
          </p>
          <div className="empty-state-actions">
            <button
              type="button"
              onClick={handleClear}
              className="button button-dark"
            >
              Clear search
            </button>
            <Link href="/archive" className="text-link">
              Browse the archive
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
