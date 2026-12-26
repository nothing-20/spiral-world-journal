"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirebaseClientAuth } from "@/lib/firebase/client";

type AdminLoginFormProps = {
  isReady: boolean;
};

function mapLoginError(error: unknown): string {
  const code =
    error && typeof error === "object" && "code" in error
      ? String(error.code)
      : "";

  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Please wait briefly before trying again.";
    case "auth/network-request-failed":
      return "Network error while contacting authentication services.";
    default:
      if (error instanceof Error && error.message) {
        return error.message;
      }
      return "Unable to sign in. Please verify your credentials.";
  }
}

export function AdminLoginForm({ isReady }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!isReady) {
      setErrorMessage("Editorial authentication is not currently configured.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setErrorMessage("Please enter both your email address and password.");
      return;
    }

    setIsSubmitting(true);
    const auth = getFirebaseClientAuth();

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );
      setPassword("");

      if (!credential.user.emailVerified) {
        await signOut(auth);
        setErrorMessage(
          "Your email address must be verified before accessing the editorial dashboard."
        );
        return;
      }

      const idToken = await credential.user.getIdToken(true);
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        await signOut(auth);
        let serverError =
          "This account is not authorized for editorial administration.";
        try {
          const payload = (await response.json()) as { error?: string };
          if (typeof payload.error === "string" && payload.error.trim()) {
            serverError = payload.error;
          }
        } catch {
          // Use fallback error message when response body is not JSON.
        }
        setErrorMessage(serverError);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setPassword("");
      setErrorMessage(mapLoginError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="admin-login-card">
      <div className="admin-login-header">
        <span className="eyebrow">
          <span className="eyebrow-line" aria-hidden="true" />
          EDITORIAL ACCESS
        </span>
        <h1>Administrator Sign-In</h1>
        <p>
          Authorized Spiral World Journal editors and administrators may sign
          in using their verified publication credentials.
        </p>
      </div>

      {!isReady && (
        <div className="admin-alert" role="alert">
          Authentication configuration is incomplete on the server.
        </div>
      )}

      {errorMessage && (
        <div className="admin-alert" role="alert">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-login-form" noValidate>
        <div className="admin-field">
          <label htmlFor="admin-email">Email address</label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isSubmitting || !isReady}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="editor@spiralworld.in"
          />
        </div>

        <div className="admin-field">
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={isSubmitting || !isReady}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <div className="admin-form-actions">
          <button
            type="submit"
            className="button button-primary admin-submit-btn"
            disabled={isSubmitting || !isReady}
          >
            {isSubmitting ? "Signing in..." : "Sign in to editorial desk"}
            <span aria-hidden="true">→</span>
          </button>
          <Link href="/" className="text-link">
            Return to journal
          </Link>
        </div>
      </form>
    </div>
  );
}
