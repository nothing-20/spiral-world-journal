import "server-only";

import { cookies } from "next/headers";
import type { DecodedIdToken } from "firebase-admin/auth";
import { getAdminAuth, getAdminFirestore, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { FIRESTORE_COLLECTIONS } from "@/lib/firebase/collections";
import { FirebaseConfigurationError } from "@/lib/firebase/config";
import type { AdminRole } from "@/lib/types/author";

export const DEFAULT_ADMIN_SESSION_COOKIE_NAME = "swj_admin_session";
export const ADMIN_SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

const VALID_ADMIN_ROLES = new Set<AdminRole>(["editor", "admin", "super_admin"]);

export class AdminAuthorizationError extends Error {
  readonly statusCode: 401 | 403;

  constructor(message: string, statusCode: 401 | 403 = 403) {
    super(message);
    this.name = "AdminAuthorizationError";
    this.statusCode = statusCode;
  }
}

export interface AdminSession {
  uid: string;
  email: string;
  role: AdminRole;
  displayName?: string;
}

export function getAdminSessionCookieName(): string {
  return (
    process.env.ADMIN_SESSION_COOKIE_NAME?.trim() ||
    DEFAULT_ADMIN_SESSION_COOKIE_NAME
  );
}

export function getAdminSessionCookieOptions(maxAgeSeconds?: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    ...(typeof maxAgeSeconds === "number" ? { maxAge: maxAgeSeconds } : {}),
  };
}

function getEnvAllowedEmails(): Set<string> {
  const raw = process.env.ADMIN_ALLOWED_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

export async function resolveAuthorizedAdmin(
  decodedToken: DecodedIdToken
): Promise<AdminSession | null> {
  if (!isFirebaseAdminConfigured()) {
    throw new FirebaseConfigurationError(
      "Cannot verify admin authorization because Firebase Admin SDK is not configured."
    );
  }

  const email = decodedToken.email?.trim().toLowerCase();
  if (!email || decodedToken.email_verified !== true) {
    return null;
  }

  const db = getAdminFirestore();
  const adminDoc = await db
    .collection(FIRESTORE_COLLECTIONS.adminUsers)
    .doc(decodedToken.uid)
    .get();

  if (adminDoc.exists) {
    const data = adminDoc.data();
    const role = data?.role;
    const isActive = data?.active === true;
    const storedEmail =
      typeof data?.email === "string" ? data.email.trim().toLowerCase() : email;

    if (
      isActive &&
      storedEmail === email &&
      typeof role === "string" &&
      VALID_ADMIN_ROLES.has(role as AdminRole)
    ) {
      return {
        uid: decodedToken.uid,
        email,
        role: role as AdminRole,
        displayName:
          typeof data?.displayName === "string" ? data.displayName : undefined,
      };
    }

    return null;
  }

  // Optional bootstrap allowlist via server-only environment variable
  const allowlist = getEnvAllowedEmails();
  if (allowlist.has(email)) {
    return {
      uid: decodedToken.uid,
      email,
      role: "admin",
      displayName: decodedToken.name,
    };
  }

  return null;
}

export async function createAdminSessionFromIdToken(idToken: string): Promise<{
  sessionCookie: string;
  maxAgeSeconds: number;
  admin: AdminSession;
}> {
  if (!isFirebaseAdminConfigured()) {
    throw new FirebaseConfigurationError(
      "Cannot create an admin session because Firebase Admin SDK is not configured."
    );
  }

  const auth = getAdminAuth();
  const decoded = await auth.verifyIdToken(idToken, true);
  const admin = await resolveAuthorizedAdmin(decoded);

  if (!admin) {
    throw new AdminAuthorizationError(
      "Authenticated user is not authorized for editorial administration.",
      403
    );
  }

  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: ADMIN_SESSION_DURATION_MS,
  });

  return {
    sessionCookie,
    maxAgeSeconds: Math.floor(ADMIN_SESSION_DURATION_MS / 1000),
    admin,
  };
}

export async function getVerifiedAdminSession(): Promise<AdminSession | null> {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(getAdminSessionCookieName())?.value;

  if (!sessionCookie) {
    return null;
  }

  try {
    const decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
    return await resolveAuthorizedAdmin(decoded);
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSession> {
  if (!isFirebaseAdminConfigured()) {
    throw new FirebaseConfigurationError(
      "Admin operations require Firebase Admin SDK configuration."
    );
  }

  const session = await getVerifiedAdminSession();
  if (!session) {
    throw new AdminAuthorizationError(
      "Valid authenticated admin session is required.",
      401
    );
  }

  return session;
}

export async function revokeAdminSession(uid: string): Promise<void> {
  if (!isFirebaseAdminConfigured()) {
    throw new FirebaseConfigurationError(
      "Cannot revoke admin session because Firebase Admin SDK is not configured."
    );
  }

  await getAdminAuth().revokeRefreshTokens(uid);
}
