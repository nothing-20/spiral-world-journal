import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getVerifiedAdminSession } from "@/lib/auth/admin";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { isFirebaseClientConfigured } from "@/lib/firebase/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editorial Sign-In",
  description: "Authorized administrator sign-in for Spiral World Journal.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage() {
  const session = await getVerifiedAdminSession();
  if (session) {
    redirect("/admin");
  }

  const isReady = isFirebaseClientConfigured() && isFirebaseAdminConfigured();

  return (
    <section className="admin-auth-section">
      <div className="container">
        <AdminLoginForm isReady={isReady} />
      </div>
    </section>
  );
}
