"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FilePlus2, Search, X } from "lucide-react";
import type { ArticleStatus } from "@/lib/types/article";

export interface SerializedAdminArticleItem {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  status: ArticleStatus;
  authorName: string;
  updatedAtIso: string;
  publishedAtIso: string | null;
}

type StatusFilter = "all" | ArticleStatus;

type AdminArticlesTableProps = {
  articles: SerializedAdminArticleItem[];
};

const FILTER_TABS: Array<{ key: StatusFilter; label: string }> = [
  { key: "all", label: "All articles" },
  { key: "draft", label: "Drafts" },
  { key: "published", label: "Published" },
  { key: "archived", label: "Archived" },
];

function formatDisplayDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function AdminArticlesTable({ articles }: AdminArticlesTableProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      all: articles.length,
      draft: 0,
      published: 0,
      archived: 0,
    };
    for (const item of articles) {
      map[item.status] += 1;
    }
    return map;
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [articles, query, statusFilter]);

  const hasActiveFilter = statusFilter !== "all" || query.trim().length > 0;

  return (
    <div className="admin-articles-shell">
      <div className="admin-articles-toolbar">
        <div className="admin-status-tabs" role="group" aria-label="Filter by article status">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`admin-tab-btn${statusFilter === tab.key ? " is-active" : ""}`}
              aria-pressed={statusFilter === tab.key}
            >
              <span>{tab.label}</span>
              <span className="admin-tab-count">{counts[tab.key]}</span>
            </button>
          ))}
        </div>

        <div className="admin-search-box">
          <Search size={15} aria-hidden="true" className="admin-search-icon" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title or slug..."
            aria-label="Search articles by title or slug"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="admin-search-clear"
              aria-label="Clear search"
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty-state">
          <p className="admin-empty-title">
            {articles.length === 0
              ? "No articles stored in Firestore yet."
              : "No articles match the current filter."}
          </p>
          <p className="admin-empty-copy">
            {articles.length === 0
              ? "Create your first draft manuscript to begin staging content inside the editorial workspace."
              : "Try clearing the search term or switching back to all article statuses."}
          </p>
          <div className="admin-empty-actions">
            {hasActiveFilter ? (
              <button
                type="button"
                className="button admin-logout-btn"
                onClick={() => {
                  setStatusFilter("all");
                  setQuery("");
                }}
              >
                Reset filters
              </button>
            ) : null}
            <Link href="/admin/articles/new" className="button button-primary">
              <FilePlus2 size={15} aria-hidden="true" />
              <span>Create new draft</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-articles-table">
            <thead>
              <tr>
                <th>Title &amp; Slug</th>
                <th>Category</th>
                <th>Status</th>
                <th>Author</th>
                <th>Last Updated</th>
                <th>Published</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link
                      href={`/admin/articles/${item.id}/edit`}
                      className="admin-article-title-link"
                    >
                      {item.title}
                    </Link>
                    <div className="admin-article-slug">/{item.slug}</div>
                  </td>
                  <td>{item.categoryId}</td>
                  <td>
                    <span className={`admin-status-badge status-${item.status}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>{item.authorName}</td>
                  <td>{formatDisplayDate(item.updatedAtIso)}</td>
                  <td>{formatDisplayDate(item.publishedAtIso)}</td>
                  <td>
                    <Link
                      href={`/admin/articles/${item.id}/edit`}
                      className="text-link"
                    >
                      {item.status === "draft" ? "Edit draft" : "Inspect"}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
