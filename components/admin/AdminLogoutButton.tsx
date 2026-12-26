"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { LogOut } from "lucide-react";
import { getFirebaseClientAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";

export function AdminLogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
      });

      if (isFirebaseClientConfigured()) {
        try {
          await signOut(getFirebaseClientAuth());
        } catch {
          // Ignore client sign-out error; server cookie clearance is authoritative.
        }
      }
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="button admin-logout-btn"
    >
      <LogOut size={15} aria-hidden="true" />
      <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
    </button>
  );
}
