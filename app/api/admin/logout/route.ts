import { NextResponse } from "next/server";
import {
  getAdminSessionCookieName,
  getAdminSessionCookieOptions,
  getVerifiedAdminSession,
  revokeAdminSession,
} from "@/lib/auth/admin";
import { isSameOriginAdminRequest } from "@/lib/auth/origin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOriginAdminRequest(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: { "Cache-Control": "no-store, private" } }
    );
  }

  const session = await getVerifiedAdminSession();
  if (session) {
    try {
      await revokeAdminSession(session.uid);
    } catch {
      // Clear the session cookie even if token revocation encounters an upstream error.
    }
  }

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store, private" } }
  );

  response.cookies.set(getAdminSessionCookieName(), "", {
    ...getAdminSessionCookieOptions(0),
    maxAge: 0,
  });

  return response;
}
