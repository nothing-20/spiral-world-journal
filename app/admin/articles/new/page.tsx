import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminArticleEditor } from "@/components/admin/AdminArticleEditor";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { getVerifiedAdminSession } from "@/lib/auth/admin";
import { listAdminAuthors } from "@/lib/repositories/adminArticles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Draft — Editorial Admin",
  description: "Create a new editorial draft article.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function NewAdminArticlePage() {
  const session = await getVerifiedAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const authors = await listAdminAuthors();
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
            <h1>New Article Draft</h1>
            <p className="admin-dashboard-lead">
              Compose and preview Markdown drafts with atomic slug reservation.
            </p>
          </div>
          <div className="admin-header-actions">
            <AdminLogoutButton />
          </div>
        </div>

        <AdminArticleEditor mode="create" authors={authorOptions} />
      </div>
    </section>
  );
}
