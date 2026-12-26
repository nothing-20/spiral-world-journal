import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, FileEdit, FolderCheck, ShieldCheck, Users } from "lucide-react";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { getVerifiedAdminSession } from "@/lib/auth/admin";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { FIRESTORE_COLLECTIONS } from "@/lib/firebase/collections";
import type { AdminRole } from "@/lib/types/author";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editorial Dashboard",
  description: "Protected editorial administration dashboard for Spiral World Journal.",
  robots: {
    index: false,
    follow: false,
  },
};

function formatRoleLabel(role: AdminRole): string {
  switch (role) {
    case "super_admin":
      return "Super Administrator";
    case "admin":
      return "Administrator";
    case "editor":
      return "Editor";
  }
}

async function getProtectedOverviewCounts() {
  const db = getAdminFirestore();
  const [publishedSnap, draftSnap, authorsSnap] = await Promise.all([
    db
      .collection(FIRESTORE_COLLECTIONS.articles)
      .where("status", "==", "published")
      .count()
      .get(),
    db
      .collection(FIRESTORE_COLLECTIONS.articles)
      .where("status", "==", "draft")
      .count()
      .get(),
    db.collection(FIRESTORE_COLLECTIONS.authors).count().get(),
  ]);

  return {
    publishedCount: publishedSnap.data().count,
    draftCount: draftSnap.data().count,
    authorsCount: authorsSnap.data().count,
  };
}

const activeModules = [
  {
    title: "Article Library",
    description:
      "Browse drafts, published articles, and archived records with search and status filters.",
    status: "Active — Phase 7.1",
    href: "/admin/articles",
    icon: BookOpen,
  },
  {
    title: "New Draft Editor",
    description:
      "Compose Markdown manuscripts, validate metadata, reserve unique slugs, and preview formatting.",
    status: "Active — Phase 7.1",
    href: "/admin/articles/new",
    icon: FileEdit,
  },
  {
    title: "Publishing & Revalidation",
    description:
      "Confirm verified drafts for public release with atomic Firestore publishing and instant cache revalidation.",
    status: "Active — Phase 7.3B",
    href: "/admin/articles",
    icon: FolderCheck,
  },
];

const plannedModules = [
  {
    title: "Authors & Media Assets",
    description:
      "Manage editorial bylines and WebP media assets stored in Firebase Storage.",
    status: "Planned — Next Phase",
    icon: Users,
  },
];

export default async function AdminDashboardPage() {
  const session = await getVerifiedAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const overview = await getProtectedOverviewCounts();
  const roleLabel = formatRoleLabel(session.role);
  const displayName = session.displayName || "Editorial Administrator";

  return (
    <section className="admin-dashboard-section">
      <div className="container">
        <div className="admin-dashboard-header">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              EDITORIAL WORKSPACE
            </span>
            <h1>Spiral World Journal Admin</h1>
            <p className="admin-dashboard-lead">
              Protected session active for {displayName}. Review staged drafts,
              preview formatting, and publish approved articles safely.
            </p>
          </div>
          <div className="admin-header-actions">
            <Link href="/" className="text-link">
              View public journal
            </Link>
            <AdminLogoutButton />
          </div>
        </div>

        <div className="admin-session-card" aria-label="Signed-in administrator details">
          <div className="admin-session-badge">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Verified Admin Session</span>
          </div>
          <dl className="admin-session-grid">
            <div>
              <dt>Display Name</dt>
              <dd>{displayName}</dd>
            </div>
            <div>
              <dt>Verified Email</dt>
              <dd>{session.email}</dd>
            </div>
            <div>
              <dt>Authorization Role</dt>
              <dd>{roleLabel}</dd>
            </div>
          </dl>
        </div>

        <div className="admin-stats-grid" aria-label="Firestore workspace overview">
          <div className="admin-stat-card">
            <span className="admin-stat-label">Published Articles (Firestore)</span>
            <strong className="admin-stat-value">{overview.publishedCount}</strong>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-label">Draft Articles (Firestore)</span>
            <strong className="admin-stat-value">{overview.draftCount}</strong>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-label">Author Profiles</span>
            <strong className="admin-stat-value">{overview.authorsCount}</strong>
          </div>
        </div>

        <div className="admin-modules-block">
          <div className="section-heading">
            <h2>Editorial Management Navigation</h2>
            <span className="section-index">PHASE 7 WORKSPACE</span>
          </div>
          <nav className="admin-modules-grid" aria-label="Editorial management sections">
            {activeModules.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.title} href={item.href} className="admin-module-card is-interactive">
                  <div className="admin-module-top">
                    <Icon size={18} aria-hidden="true" />
                    <span className="admin-module-status is-active">{item.status}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </Link>
              );
            })}
            {plannedModules.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="admin-module-card" aria-disabled="true">
                  <div className="admin-module-top">
                    <Icon size={18} aria-hidden="true" />
                    <span className="admin-module-status">{item.status}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}
