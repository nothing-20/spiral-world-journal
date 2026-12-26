"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Clock3,
  Eye,
  PenLine,
  Plus,
  Save,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { MarkdownContent } from "@/components/MarkdownContent";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { extractMarkdownHeadings } from "@/lib/content/markdown";
import { createArticleInputSchema, updateDraftArticleInputSchema } from "@/lib/schemas/article";
import type { ArticleReference, ArticleStatus } from "@/lib/types/article";

export interface AuthorOption {
  id: string;
  name: string;
  role: string;
}

export interface EditableArticleData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  categoryId: CategoryId;
  tags: string[];
  bodyMarkdown: string;
  authorId: string;
  coverImage: string;
  coverAlt: string;
  imageCredit: string;
  status: ArticleStatus;
  featured: boolean;
  publishedAtIso: string | null;
  createdAtIso: string;
  updatedAtIso: string;
  references: ArticleReference[];
  readingTime: number;
  seoTitle?: string;
  metaDescription?: string;
}

type AdminArticleEditorProps = {
  mode: "create" | "edit";
  authors: AuthorOption[];
  initialArticle?: EditableArticleData;
};

function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(120, Math.max(1, Math.ceil(words / 200)));
}

function parseTagsInput(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function resolveClientPreviewImageUrl(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  if (
    trimmed.startsWith("articles/covers/") ||
    trimmed.startsWith("articles/content/")
  ) {
    const bucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim();
    if (!bucket) return "";
    return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(trimmed)}?alt=media`;
  }
  return "";
}

function buildDraftFingerprint(fields: {
  title: string;
  slug: string;
  excerpt: string;
  categoryId: CategoryId;
  tags: string[];
  bodyMarkdown: string;
  authorId: string;
  coverImage: string;
  coverAlt: string;
  imageCredit: string;
  featured: boolean;
  readingTime: number;
  seoTitle?: string;
  metaDescription?: string;
  references: ArticleReference[];
}): string {
  return JSON.stringify({
    title: fields.title.trim(),
    slug: fields.slug.trim().toLowerCase(),
    excerpt: fields.excerpt.trim(),
    categoryId: fields.categoryId,
    tags: fields.tags,
    bodyMarkdown: fields.bodyMarkdown.trim(),
    authorId: fields.authorId.trim(),
    coverImage: fields.coverImage.trim(),
    coverAlt: fields.coverAlt.trim(),
    imageCredit: fields.imageCredit.trim(),
    featured: fields.featured,
    readingTime: fields.readingTime,
    seoTitle: fields.seoTitle?.trim() || "",
    metaDescription: fields.metaDescription?.trim() || "",
    references: fields.references
      .filter((ref) => ref.title.trim() || ref.url.trim())
      .map((ref) => ({
        title: ref.title.trim(),
        url: ref.url.trim(),
        publisher: ref.publisher?.trim() || "",
      })),
  });
}

export function AdminArticleEditor({
  mode,
  authors,
  initialArticle,
}: AdminArticleEditorProps) {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState<ArticleStatus>(
    initialArticle?.status ?? "draft"
  );
  const [publishedAtIso, setPublishedAtIso] = useState<string | null>(
    initialArticle?.publishedAtIso ?? null
  );
  const [updatedAtIso, setUpdatedAtIso] = useState<string | null>(
    initialArticle?.updatedAtIso ?? null
  );
  const isLockedNonDraft = mode === "edit" && currentStatus !== "draft";

  const [title, setTitle] = useState(initialArticle?.title ?? "");
  const [slug, setSlug] = useState(initialArticle?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(mode === "edit");
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt ?? "");
  const [categoryId, setCategoryId] = useState<CategoryId>(
    initialArticle?.categoryId ?? "Technology"
  );
  const [tagsRaw, setTagsRaw] = useState(
    initialArticle?.tags.join(", ") ?? ""
  );
  const [authorId, setAuthorId] = useState(
    initialArticle?.authorId ?? authors[0]?.id ?? "editorial-team"
  );
  const [seoTitle, setSeoTitle] = useState(initialArticle?.seoTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(
    initialArticle?.metaDescription ?? ""
  );
  const [coverImage, setCoverImage] = useState(
    initialArticle?.coverImage ?? ""
  );
  const [coverAlt, setCoverAlt] = useState(initialArticle?.coverAlt ?? "");
  const [imageCredit, setImageCredit] = useState(
    initialArticle?.imageCredit ?? ""
  );
  const [featured, setFeatured] = useState(initialArticle?.featured ?? false);
  const [readingTime, setReadingTime] = useState<number>(
    initialArticle?.readingTime ?? 5
  );
  const [readingTimeManual, setReadingTimeManual] = useState(mode === "edit");
  const [bodyMarkdown, setBodyMarkdown] = useState(
    initialArticle?.bodyMarkdown ?? ""
  );
  const [references, setReferences] = useState<ArticleReference[]>(
    initialArticle?.references ?? []
  );

  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [failedPreviewCoverUrl, setFailedPreviewCoverUrl] = useState<string | null>(
    null
  );
  const [slugStatus, setSlugStatus] = useState<{
    state: "idle" | "checking" | "available" | "taken" | "invalid";
    message?: string;
  }>({ state: "idle" });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedLiveSlug, setPublishedLiveSlug] = useState<string | null>(
    initialArticle?.status === "published" ? initialArticle.slug : null
  );
  const [savedFingerprint, setSavedFingerprint] = useState<string>(() =>
    initialArticle
      ? buildDraftFingerprint({
          title: initialArticle.title,
          slug: initialArticle.slug,
          excerpt: initialArticle.excerpt,
          categoryId: initialArticle.categoryId,
          tags: initialArticle.tags,
          bodyMarkdown: initialArticle.bodyMarkdown,
          authorId: initialArticle.authorId,
          coverImage: initialArticle.coverImage,
          coverAlt: initialArticle.coverAlt,
          imageCredit: initialArticle.imageCredit,
          featured: initialArticle.featured,
          readingTime: initialArticle.readingTime,
          seoTitle: initialArticle.seoTitle,
          metaDescription: initialArticle.metaDescription,
          references: initialArticle.references,
        })
      : ""
  );

  const parsedTags = parseTagsInput(tagsRaw);
  const wordCount = bodyMarkdown.trim().split(/\s+/).filter(Boolean).length;
  const resolvedPreviewCoverUrl = resolveClientPreviewImageUrl(coverImage);
  const hasPreviewCoverError =
    Boolean(resolvedPreviewCoverUrl) &&
    failedPreviewCoverUrl === resolvedPreviewCoverUrl;
  const selectedAuthor = authors.find((a) => a.id === authorId);
  const selectedCategory = CATEGORIES.find((c) => c.id === categoryId);
  const previewHeadings = extractMarkdownHeadings(bodyMarkdown);
  const activeReferences = references.filter(
    (ref) => ref.title.trim() || ref.url.trim()
  );
  const currentFingerprint = buildDraftFingerprint({
    title,
    slug,
    excerpt,
    categoryId,
    tags: parsedTags,
    bodyMarkdown,
    authorId,
    coverImage,
    coverAlt,
    imageCredit,
    featured,
    readingTime: Number.isFinite(readingTime)
      ? Math.max(1, Math.min(120, Math.round(readingTime)))
      : estimateReadingMinutes(bodyMarkdown),
    seoTitle,
    metaDescription,
    references,
  });
  const hasUnsavedChanges =
    mode === "edit" && currentFingerprint !== savedFingerprint;
  const isBusy = isSaving || isPublishing;
  const isFormDisabled = isLockedNonDraft || isBusy;

  useEffect(() => {
    if (!showPublishModal) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPublishing) {
        setShowPublishModal(false);
        setPublishError(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showPublishModal, isPublishing]);

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!slugManuallyEdited) {
      setSlug(slugifyTitle(nextTitle));
      setSlugStatus({ state: "idle" });
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugManuallyEdited(true);
    setSlug(nextSlug.toLowerCase());
    setSlugStatus({ state: "idle" });
  }

  function handleBodyChange(nextBody: string) {
    setBodyMarkdown(nextBody);
    if (!readingTimeManual) {
      setReadingTime(estimateReadingMinutes(nextBody));
    }
  }

  async function handleCheckSlug() {
    const candidate = slug.trim().toLowerCase();
    if (!candidate) {
      setSlugStatus({ state: "invalid", message: "Enter a slug first." });
      return;
    }

    setSlugStatus({ state: "checking", message: "Checking..." });
    try {
      const params = new URLSearchParams({ slug: candidate });
      if (mode === "edit" && initialArticle?.id) {
        params.set("excludeId", initialArticle.id);
      }
      const res = await fetch(`/api/admin/articles/slug-check?${params.toString()}`);
      const data = (await res.json()) as {
        validFormat?: boolean;
        available?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setSlugStatus({
          state: "invalid",
          message: data.error ?? "Unable to check slug.",
        });
        return;
      }
      if (!data.validFormat) {
        setSlugStatus({
          state: "invalid",
          message: "Use lowercase letters, numbers, and hyphens only.",
        });
        return;
      }
      if (data.available) {
        setSlugStatus({ state: "available", message: "Slug is available." });
      } else {
        setSlugStatus({
          state: "taken",
          message: "This slug is already reserved by another article.",
        });
      }
    } catch {
      setSlugStatus({ state: "invalid", message: "Network check failed." });
    }
  }

  function addReference() {
    setReferences((prev) => [...prev, { title: "", publisher: "", url: "" }]);
  }

  function updateReference(
    index: number,
    field: keyof ArticleReference,
    value: string
  ) {
    setReferences((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  }

  function removeReference(index: number) {
    setReferences((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (isLockedNonDraft) {
      setErrorMessage(
        "Only draft articles can be saved in this phase. Published and archived articles are read-only."
      );
      return;
    }

    const payload = {
      title: title.trim(),
      slug: slug.trim().toLowerCase(),
      excerpt: excerpt.trim(),
      categoryId,
      tags: parsedTags,
      bodyMarkdown: bodyMarkdown.trim(),
      authorId: authorId.trim(),
      coverImage: coverImage.trim(),
      coverAlt: coverAlt.trim(),
      imageCredit: imageCredit.trim(),
      status: "draft" as const,
      featured,
      ...(mode === "create" ? { publishedAt: null } : {}),
      references: references
        .filter((ref) => ref.title.trim() || ref.url.trim())
        .map((ref) => ({
          title: ref.title.trim(),
          url: ref.url.trim(),
          ...(ref.publisher?.trim() ? { publisher: ref.publisher.trim() } : {}),
        })),
      readingTime: Number.isFinite(readingTime)
        ? Math.max(1, Math.min(120, Math.round(readingTime)))
        : estimateReadingMinutes(bodyMarkdown),
      seoTitle: seoTitle.trim() || undefined,
      metaDescription: metaDescription.trim() || undefined,
    };

    const validation =
      mode === "create"
        ? createArticleInputSchema.safeParse(payload)
        : updateDraftArticleInputSchema.safeParse(payload);

    if (!validation.success) {
      setErrorMessage(
        validation.error.issues[0]?.message ?? "Please review form errors."
      );
      return;
    }

    setIsSaving(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/articles"
          : `/api/admin/articles/${encodeURIComponent(initialArticle?.id ?? "")}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        article?: { id: string; updatedAt?: string };
        error?: string;
      };

      if (!res.ok) {
        setErrorMessage(data.error ?? "Failed to save draft.");
        return;
      }

      if (mode === "create" && data.article?.id) {
        router.replace(`/admin/articles/${data.article.id}/edit?saved=1`);
        router.refresh();
        return;
      }

      setSavedFingerprint(currentFingerprint);
      if (data.article?.updatedAt) {
        setUpdatedAtIso(data.article.updatedAt);
      }
      setSuccessMessage("Draft saved to Firestore cleanly.");
      router.refresh();
    } catch {
      setErrorMessage("Network error while saving draft.");
    } finally {
      setIsSaving(false);
    }
  }

  function openPublishDialog() {
    setErrorMessage(null);
    setSuccessMessage(null);
    setPublishError(null);
    setShowPublishModal(true);
  }

  function cancelPublishDialog() {
    if (isPublishing) return;
    setShowPublishModal(false);
    setPublishError(null);
  }

  async function confirmAndPublish() {
    if (
      mode !== "edit" ||
      !initialArticle?.id ||
      currentStatus !== "draft" ||
      hasUnsavedChanges
    ) {
      return;
    }

    setPublishError(null);
    setErrorMessage(null);
    setIsPublishing(true);

    try {
      const res = await fetch(
        `/api/admin/articles/${encodeURIComponent(initialArticle.id)}/publish`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirm: true }),
        }
      );

      const data = (await res.json()) as {
        article?: {
          slug: string;
          status: ArticleStatus;
          publishedAt?: string | null;
          updatedAt?: string;
        };
        error?: string;
      };

      if (!res.ok) {
        setPublishError(data.error ?? "Failed to publish article.");
        return;
      }

      setCurrentStatus(data.article?.status ?? "published");
      if (data.article?.publishedAt) {
        setPublishedAtIso(data.article.publishedAt);
      }
      if (data.article?.updatedAt) {
        setUpdatedAtIso(data.article.updatedAt);
      }
      const nextLiveSlug = data.article?.slug ?? slug.trim().toLowerCase();
      setPublishedLiveSlug(nextLiveSlug);
      setShowPublishModal(false);
      setSuccessMessage("Article published and public caches revalidated.");
      router.refresh();
    } catch {
      setPublishError("Network error while publishing article.");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="admin-editor-form" noValidate>
      {isLockedNonDraft && (
        <div className="admin-alert" role="alert">
          This article has status <strong>{currentStatus}</strong>. Draft
          editing and re-publishing are locked so published or archived records
          are preserved cleanly.{" "}
          {currentStatus === "published" && publishedLiveSlug && (
            <Link href={`/articles/${publishedLiveSlug}`} className="text-link">
              View live article
            </Link>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="admin-alert" role="alert">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="admin-success-banner" role="status">
          <span>{successMessage}</span>
          {publishedLiveSlug && currentStatus === "published" && (
            <>
              {" "}
              <Link
                href={`/articles/${publishedLiveSlug}`}
                className="text-link"
              >
                Open public article <ArrowUpRight size={14} />
              </Link>
            </>
          )}
        </div>
      )}

      <div className="admin-editor-grid">
        <div className="admin-editor-main">
          <div className="admin-panel">
            <h2>Core Article Details</h2>
            <div className="admin-field">
              <label htmlFor="article-title">Title *</label>
              <input
                id="article-title"
                type="text"
                required
                maxLength={180}
                disabled={isLockedNonDraft || isSaving}
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Clear, descriptive headline"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="article-slug">URL Slug *</label>
              <div className="admin-slug-row">
                <input
                  id="article-slug"
                  type="text"
                  required
                  maxLength={120}
                  disabled={isLockedNonDraft || isSaving}
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="article-url-slug"
                />
                <button
                  type="button"
                  onClick={handleCheckSlug}
                  disabled={isLockedNonDraft || isSaving}
                  className="button admin-logout-btn"
                >
                  Check availability
                </button>
              </div>
              {slugStatus.message && (
                <p
                  className={`admin-hint slug-${slugStatus.state}`}
                  role="status"
                >
                  {slugStatus.message}
                </p>
              )}
            </div>

            <div className="admin-field">
              <label htmlFor="article-excerpt">
                Excerpt * ({excerpt.trim().length}/400)
              </label>
              <textarea
                id="article-excerpt"
                rows={3}
                required
                maxLength={400}
                disabled={isLockedNonDraft || isSaving}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Concise summary shown on cards and search results (140–160 chars ideal)"
              />
            </div>

            <div className="admin-two-col">
              <div className="admin-field">
                <label htmlFor="article-category">Category *</label>
                <select
                  id="article-category"
                  disabled={isLockedNonDraft || isSaving}
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value as CategoryId)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.fullName} ({cat.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field">
                <label htmlFor="article-author">Author *</label>
                <select
                  id="article-author"
                  disabled={isLockedNonDraft || isSaving}
                  value={authorId}
                  onChange={(e) => setAuthorId(e.target.value)}
                >
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.id})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="admin-two-col">
              <div className="admin-field">
                <label htmlFor="article-tags">
                  Tags (comma-separated, max 12)
                </label>
                <input
                  id="article-tags"
                  type="text"
                  disabled={isLockedNonDraft || isSaving}
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="Artificial Intelligence, Beginners"
                />
                {parsedTags.length > 0 && (
                  <div className="tag-list">
                    {parsedTags.map((tag) => (
                      <span key={tag} className="tag-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="admin-field">
                <label htmlFor="article-reading-time">
                  Reading Time (minutes, 1–120)
                </label>
                <input
                  id="article-reading-time"
                  type="number"
                  min={1}
                  max={120}
                  disabled={isLockedNonDraft || isSaving}
                  value={readingTime}
                  onChange={(e) => {
                    setReadingTimeManual(true);
                    setReadingTime(Number(e.target.value) || 1);
                  }}
                />
                <span className="admin-hint">
                  Word count: {wordCount} words (~{estimateReadingMinutes(bodyMarkdown)} min at 200 wpm)
                </span>
              </div>
            </div>
          </div>

          <div className="admin-panel">
            <div className="admin-editor-bar">
              <div>
                <h2>Markdown Body *</h2>
                <p className="admin-hint">
                  Supports `##` / `###` headings, lists, links, blockquotes,
                  code blocks, and GFM tables. Use `##` (not `#`) for sections.
                </p>
              </div>
              <div className="admin-status-tabs" role="tablist" aria-label="Markdown mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorTab === "write"}
                  onClick={() => setEditorTab("write")}
                  className={`admin-tab-btn${editorTab === "write" ? " is-active" : ""}`}
                >
                  <PenLine size={14} aria-hidden="true" />
                  <span>Write</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorTab === "preview"}
                  onClick={() => setEditorTab("preview")}
                  className={`admin-tab-btn${editorTab === "preview" ? " is-active" : ""}`}
                >
                  <Eye size={14} aria-hidden="true" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {editorTab === "write" ? (
              <div className="admin-field">
                <label htmlFor="article-body" className="sr-only">
                  Markdown Body
                </label>
                <textarea
                  id="article-body"
                  rows={18}
                  required
                  disabled={isLockedNonDraft || isSaving}
                  value={bodyMarkdown}
                  onChange={(e) => handleBodyChange(e.target.value)}
                  className="admin-markdown-textarea"
                  placeholder={"## Introduction\n\nWrite clear, evidence-based explanations..."}
                />
              </div>
            ) : (
              <div className="admin-markdown-preview">
                <div className="admin-preview-header">
                  <span className="category-label">
                    {selectedCategory?.fullName ?? categoryId} <span>·</span>{" "}
                    {readingTime} min read
                  </span>
                  <h2 className="admin-preview-title">
                    {title.trim() || "Untitled draft article"}
                  </h2>
                  {excerpt.trim() && (
                    <p className="admin-preview-deck">{excerpt.trim()}</p>
                  )}
                  <div className="article-byline">
                    <span>
                      By {selectedAuthor?.name ?? authorId}
                    </span>
                    <span>Draft preview</span>
                  </div>
                  {parsedTags.length > 0 && (
                    <div className="tag-list article-tags" aria-label="Preview tags">
                      {parsedTags.map((tag) => (
                        <span key={tag} className="tag-pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="admin-preview-cover-block">
                  {resolvedPreviewCoverUrl && !hasPreviewCoverError ? (
                    <figure className="admin-preview-figure">
                      <div className="admin-preview-hero">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolvedPreviewCoverUrl}
                          alt={coverAlt.trim() || title.trim() || "Article cover"}
                          onError={() =>
                            setFailedPreviewCoverUrl(resolvedPreviewCoverUrl)
                          }
                        />
                      </div>
                      {(coverAlt.trim() || imageCredit.trim()) && (
                        <figcaption className="admin-preview-figcaption">
                          {coverAlt.trim() && (
                            <span>
                              <strong>Alt:</strong> {coverAlt.trim()}
                            </span>
                          )}
                          {imageCredit.trim() && (
                            <span>
                              <strong>Credit:</strong> {imageCredit.trim()}
                            </span>
                          )}
                        </figcaption>
                      )}
                    </figure>
                  ) : (
                    <div className="admin-preview-cover-missing" role="status">
                      {hasPreviewCoverError
                        ? "Cover image failed to load from the configured URL or storage path."
                        : "Enter a valid Firebase Storage path or HTTPS image URL to preview the cover image."}
                    </div>
                  )}
                </div>

                {previewHeadings.length > 0 && (
                  <div className="admin-preview-toc">
                    <span className="admin-preview-toc-label">
                      IN THIS ARTICLE ({previewHeadings.length} SECTIONS ·{" "}
                      <Clock3 size={12} aria-hidden="true" className="inline-icon" />{" "}
                      {readingTime} MIN READ)
                    </span>
                    <ol>
                      {previewHeadings.map((heading) => (
                        <li key={heading.id}>
                          <a href={`#${heading.id}`}>{heading.text}</a>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="article-body">
                  {bodyMarkdown.trim() ? (
                    <MarkdownContent markdown={bodyMarkdown} />
                  ) : (
                    <p className="admin-hint">
                      Nothing to preview yet. Switch to Write to add Markdown content.
                    </p>
                  )}

                  {activeReferences.length > 0 && (
                    <section className="article-references">
                      <h2>References &amp; Further Reading</h2>
                      <ol>
                        {activeReferences.map((ref, index) => (
                          <li key={`preview-ref-${index}`}>
                            {ref.url.trim() ? (
                              <a
                                href={ref.url.trim()}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {ref.title.trim() || ref.url.trim()}
                              </a>
                            ) : (
                              <span>{ref.title.trim()}</span>
                            )}
                            {ref.publisher?.trim() ? ` — ${ref.publisher.trim()}` : null}
                          </li>
                        ))}
                      </ol>
                    </section>
                  )}
                </div>

                <div className="admin-preview-seo">
                  <span className="admin-preview-toc-label">SEO METADATA PREVIEW</span>
                  <p className="admin-preview-seo-title">
                    {seoTitle.trim() || title.trim() || "Untitled article"}
                  </p>
                  <p className="admin-preview-seo-url">
                    https://blog.spiralworld.in/articles/{slug.trim() || "article-slug"}
                  </p>
                  <p className="admin-preview-seo-desc">
                    {metaDescription.trim() || excerpt.trim() || "No description provided."}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>References &amp; Sources</h2>
              <button
                type="button"
                onClick={addReference}
                disabled={isLockedNonDraft || isSaving || references.length >= 50}
                className="button admin-logout-btn"
              >
                <Plus size={14} aria-hidden="true" />
                <span>Add reference</span>
              </button>
            </div>

            {references.length === 0 ? (
              <p className="admin-hint">No references added yet.</p>
            ) : (
              <div className="admin-refs-list">
                {references.map((ref, idx) => (
                  <div key={idx} className="admin-ref-row">
                    <div className="admin-two-col">
                      <div className="admin-field">
                        <label htmlFor={`ref-title-${idx}`}>Source Title *</label>
                        <input
                          id={`ref-title-${idx}`}
                          type="text"
                          disabled={isLockedNonDraft || isSaving}
                          value={ref.title}
                          onChange={(e) =>
                            updateReference(idx, "title", e.target.value)
                          }
                        />
                      </div>
                      <div className="admin-field">
                        <label htmlFor={`ref-pub-${idx}`}>Publisher</label>
                        <input
                          id={`ref-pub-${idx}`}
                          type="text"
                          disabled={isLockedNonDraft || isSaving}
                          value={ref.publisher ?? ""}
                          onChange={(e) =>
                            updateReference(idx, "publisher", e.target.value)
                          }
                        />
                      </div>
                    </div>
                    <div className="admin-slug-row">
                      <input
                        type="url"
                        aria-label={`Reference ${idx + 1} URL`}
                        placeholder="https://..."
                        disabled={isLockedNonDraft || isSaving}
                        value={ref.url}
                        onChange={(e) =>
                          updateReference(idx, "url", e.target.value)
                        }
                      />
                      <button
                        type="button"
                        onClick={() => removeReference(idx)}
                        disabled={isLockedNonDraft || isSaving}
                        className="button admin-logout-btn"
                        aria-label={`Remove reference ${idx + 1}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="admin-editor-sidebar">
          <div className="admin-panel">
            <h2>Publication Controls</h2>
            <p className="admin-hint">
              Saving keeps the manuscript as a private <strong>draft</strong>.
              Publishing requires explicit confirmation and updates the live
              public journal immediately.
            </p>
            {mode === "edit" && initialArticle && (
              <dl className="admin-meta-dl">
                <div>
                  <dt>Article ID</dt>
                  <dd>{initialArticle.id}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <span className={`admin-status-badge status-${currentStatus}`}>
                      {currentStatus}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd>{new Date(initialArticle.createdAtIso).toLocaleString()}</dd>
                </div>
                <div>
                  <dt>Last Updated</dt>
                  <dd>
                    {new Date(
                      updatedAtIso ?? initialArticle.updatedAtIso
                    ).toLocaleString()}
                  </dd>
                </div>
                {publishedAtIso && (
                  <div>
                    <dt>Published At</dt>
                    <dd>{new Date(publishedAtIso).toLocaleString()}</dd>
                  </div>
                )}
              </dl>
            )}

            <label className="admin-checkbox-row">
              <input
                type="checkbox"
                checked={featured}
                disabled={isFormDisabled}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span>Mark as featured candidate</span>
            </label>

            <button
              type="submit"
              disabled={isFormDisabled}
              className="button button-primary admin-save-full"
            >
              <Save size={15} aria-hidden="true" />
              <span>{isSaving ? "Saving draft..." : "Save draft"}</span>
            </button>

            {mode === "edit" && currentStatus === "draft" && (
              <div className="admin-publish-box">
                <button
                  type="button"
                  onClick={openPublishDialog}
                  disabled={isBusy || hasUnsavedChanges}
                  className="button button-publish admin-save-full"
                >
                  <Send size={15} aria-hidden="true" />
                  <span>Publish article</span>
                </button>
                {hasUnsavedChanges ? (
                  <p className="admin-hint">
                    Save your draft edits before publishing so the confirmed
                    snapshot matches Firestore.
                  </p>
                ) : (
                  <p className="admin-hint">
                    Opens a confirmation dialog before publishing to{" "}
                    <code>/articles/{slug.trim() || "..."}</code>.
                  </p>
                )}
              </div>
            )}

            {mode === "create" && (
              <p className="admin-hint">
                Save the draft first to enable editorial preview and publishing.
              </p>
            )}
          </div>

          <div className="admin-panel">
            <h2>Cover Image &amp; Credit</h2>
            {resolvedPreviewCoverUrl && !hasPreviewCoverError ? (
              <div className="admin-cover-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolvedPreviewCoverUrl}
                  alt={coverAlt.trim() || "Cover preview"}
                  onError={() =>
                    setFailedPreviewCoverUrl(resolvedPreviewCoverUrl)
                  }
                />
              </div>
            ) : (
              <p className="admin-hint">
                {hasPreviewCoverError
                  ? "Unable to load cover preview image."
                  : "Enter a cover storage path or HTTPS URL to preview."}
              </p>
            )}
            <div className="admin-field">
              <label htmlFor="article-cover">
                Cover Image Path or URL *
              </label>
              <input
                id="article-cover"
                type="text"
                required
                disabled={isLockedNonDraft || isSaving}
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="articles/covers/<slug>/<file>.webp"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="article-cover-alt">
                Cover Alt Text * ({coverAlt.trim().length}/240)
              </label>
              <textarea
                id="article-cover-alt"
                rows={2}
                required
                maxLength={240}
                disabled={isLockedNonDraft || isSaving}
                value={coverAlt}
                onChange={(e) => setCoverAlt(e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="article-image-credit">
                Image Credit ({imageCredit.trim().length}/200)
              </label>
              <input
                id="article-image-credit"
                type="text"
                maxLength={200}
                disabled={isLockedNonDraft || isSaving}
                value={imageCredit}
                onChange={(e) => setImageCredit(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-panel">
            <h2>SEO Metadata (Optional)</h2>
            <div className="admin-field">
              <label htmlFor="article-seo-title">
                SEO Title ({seoTitle.trim().length}/180)
              </label>
              <input
                id="article-seo-title"
                type="text"
                maxLength={180}
                disabled={isLockedNonDraft || isSaving}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Defaults to article title"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="article-meta-desc">
                Meta Description ({metaDescription.trim().length}/320)
              </label>
              <textarea
                id="article-meta-desc"
                rows={3}
                maxLength={320}
                disabled={isLockedNonDraft || isSaving}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Optional editorial search description"
              />
            </div>
          </div>

          <Link href="/admin/articles" className="text-link">
            ← Back to article library
          </Link>
        </aside>
      </div>

      {showPublishModal && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              cancelPublishDialog();
            }
          }}
        >
          <div
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="publish-dialog-title"
          >
            <div className="admin-modal-header">
              <div>
                <span className="eyebrow">CONFIRM PUBLICATION</span>
                <h2 id="publish-dialog-title">Publish article to Spiral World Journal?</h2>
              </div>
              <button
                type="button"
                onClick={cancelPublishDialog}
                disabled={isPublishing}
                className="admin-modal-close"
                aria-label="Close publish confirmation"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="admin-modal-body">
              <p className="admin-modal-lead">
                This action transitions the article status from{" "}
                <strong>draft</strong> to <strong>published</strong>, assigns
                the server publication timestamp, and exposes the article on the
                public website, sitemap, and RSS feed.
              </p>

              <div className="admin-confirm-summary">
                {resolvedPreviewCoverUrl && !hasPreviewCoverError ? (
                  <div className="admin-confirm-cover">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolvedPreviewCoverUrl}
                      alt={coverAlt.trim() || title.trim() || "Article cover"}
                    />
                  </div>
                ) : (
                  <div className="admin-preview-cover-missing">
                    Cover image preview is unavailable or failed to load.
                  </div>
                )}

                <dl className="admin-confirm-dl">
                  <div>
                    <dt>Title</dt>
                    <dd>{title.trim()}</dd>
                  </div>
                  <div>
                    <dt>Slug &amp; Public URL</dt>
                    <dd>
                      <code>/{slug.trim()}</code>{" "}
                      <span className="admin-hint">
                        (https://blog.spiralworld.in/articles/{slug.trim()})
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>Category</dt>
                    <dd>{selectedCategory?.fullName ?? categoryId}</dd>
                  </div>
                  <div>
                    <dt>Author</dt>
                    <dd>{selectedAuthor?.name ?? authorId}</dd>
                  </div>
                </dl>
              </div>

              {publishError && (
                <div className="admin-alert" role="alert">
                  {publishError}
                </div>
              )}
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                onClick={cancelPublishDialog}
                disabled={isPublishing}
                className="button admin-logout-btn"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAndPublish}
                disabled={isPublishing}
                className="button button-publish"
              >
                <Send size={15} aria-hidden="true" />
                <span>{isPublishing ? "Publishing..." : "Confirm & Publish"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
