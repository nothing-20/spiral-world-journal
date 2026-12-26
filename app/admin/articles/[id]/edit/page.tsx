import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminArticleEditor } from "@/components/admin/AdminArticleEditor";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { getVerifiedAdminSession } from "@/lib/auth/admin";
import {
  getAdminArticleById,
  listAdminAuthors,
} from "@/lib/repositories/adminArticles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Draft — Editorial Admin",
  description: "Edit and preview an existing draft manuscript.",
  robots: {
    index: false,
    follow: false,
  },
};

type EditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditAdminArticlePage({ params }: EditPageProps) {
  const session = await getVerifiedAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const [article, authors] = await Promise.all([
    getAdminArticleById(id),
    listAdminAuthors(),
  ]);

  if (!article) {
    notFound();
  }

  const serializedArticle = {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    categoryId: article.categoryId,
    tags: article.tags,
    bodyMarkdown: article.bodyMarkdown,
    authorId: article.authorId,
    coverImage: article.coverImage,
    coverAlt: article.coverAlt,
    imageCredit: article.imageCredit,
    status: article.status,
    featured: article.featured,
    publishedAtIso: article.publishedAt ? article.publishedAt.toISOString() : null,
    createdAtIso: article.createdAt.toISOString(),
    updatedAtIso: article.updatedAt.toISOString(),
    references: article.references,
    readingTime: article.readingTime,
    seoTitle: article.seoTitle,
    metaDescription: article.metaDescription,
  };

  const authorOptions = authors.map((a) => ({
    id: a.id,
    name: a.name,
    role: a.role,
  }));

  return (
    <section className="admin-dashboard-section">
      <div className="container">
        <div className="admin-dashboard-header">
          <div>
            <Link href="/admin/articles" className="back-link">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to article library
            </Link>
            <h1>Edit Draft</h1>
            <p className="admin-dashboard-lead">
              Updating manuscript <code>{article.slug}</code> (ID:{" "}
              <code>{article.id}</code>).
            </p>
          </div>
          <div className="admin-header-actions">
            <AdminLogoutButton />
          </div>
        </div>

        <AdminArticleEditor
          mode="edit"
          authors={authorOptions}
          initialArticle={serializedArticle}
        />
      </div>
    </section>
  );
}
