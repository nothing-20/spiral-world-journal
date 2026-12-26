import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AdminAuthorizationError,
  createAdminSessionFromIdToken,
  getAdminSessionCookieName,
  getAdminSessionCookieOptions,
  getVerifiedAdminSession,
} from "@/lib/auth/admin";
import { isSameOriginAdminRequest } from "@/lib/auth/origin";
import { FirebaseConfigurationError } from "@/lib/firebase/config";

export const dynamic = "force-dynamic";

const sessionRequestSchema = z.object({
  idToken: z.string().trim().min(20, "Invalid authentication token").max(8192),
});

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, private",
    },
  });
}

export async function GET() {
  const session = await getVerifiedAdminSession();
  if (!session) {
    return noStoreJson({ authenticated: false, error: "Unauthorized" }, 401);
  }

  return noStoreJson({
    authenticated: true,
    admin: {
      displayName: session.displayName ?? "Editorial Administrator",
      email: session.email,
      role: session.role,
    },
  });
}

export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request)) {
    return noStoreJson({ error: "Invalid request origin." }, 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: "Invalid JSON request body." }, 400);
  }

  const parsed = sessionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: "A valid authentication token is required." }, 400);
  }

  try {
    const { sessionCookie, maxAgeSeconds, admin } =
      await createAdminSessionFromIdToken(parsed.data.idToken);

    const response = noStoreJson(
      {
        authenticated: true,
        role: admin.role,
      },
      200
    );

    response.cookies.set(
      getAdminSessionCookieName(),
      sessionCookie,
      getAdminSessionCookieOptions(maxAgeSeconds)
    );

    return response;
  } catch (error) {
    if (error instanceof FirebaseConfigurationError) {
      return noStoreJson(
        { error: "Authentication service is temporarily unavailable." },
        503
      );
    }

    if (error instanceof AdminAuthorizationError) {
      return noStoreJson(
        { error: "This account is not authorized for editorial administration." },
        error.statusCode
      );
    }

    return noStoreJson(
      { error: "Authentication failed. Confirm verified credentials and retry." },
      401
    );
  }
}
