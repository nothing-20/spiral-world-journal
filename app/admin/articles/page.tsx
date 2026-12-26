import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, FilePlus2 } from "lucide-react";
import { AdminArticlesTable } from "@/components/admin/AdminArticlesTable";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { getVerifiedAdminSession } from "@/lib/auth/admin";
import { listAdminArticles } from "@/lib/repositories/adminArticles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Article Library — Editorial Admin",
  description: "Manage editorial drafts and review article statuses.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminArticlesPage() {
  const session = await getVerifiedAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const articles = await listAdminArticles({ limit: 200 });
  const serialized = articles.map((article) => ({
    id: article.id,
    title: article.title,
    slug: article.slug,
    categoryId: article.categoryId,
    status: article.status,
    authorName: article.authorName,
    updatedAtIso: article.updatedAt.toISOString(),
    publishedAtIso: article.publishedAt ? article.publishedAt.toISOString() : null,
  }));

  return (
    <section className="admin-dashboard-section">
      <div className="container">
        <div className="admin-dashboard-header">
          <div>
            <Link href="/admin" className="back-link">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to dashboard
            </Link>
            <h1>Article Library</h1>
            <p className="admin-dashboard-lead">
              Review drafts, published articles, and archived records.
              Publishing controls will be enabled in a future phase.
            </p>
          </div>
          <div className="admin-header-actions">
            <Link href="/admin/articles/new" className="button button-primary">
              <FilePlus2 size={15} aria-hidden="true" />
              <span>New draft</span>
            </Link>
            <AdminLogoutButton />
          </div>
        </div>

        <AdminArticlesTable articles={serialized} />
      </div>
    </section>
  );
}
