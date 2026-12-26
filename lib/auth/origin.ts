import "server-only";

import { SITE_URL } from "@/lib/seo/constants";

function normalizeOrigin(raw: string | null): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

function getAllowedRequestOrigins(request: Request): Set<string> {
  const allowed = new Set<string>();

  const siteOrigin = normalizeOrigin(SITE_URL);
  if (siteOrigin) {
    allowed.add(siteOrigin);
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host")?.trim();
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    normalizeOrigin(request.url)?.split("://")[0] ||
    "http";

  if (host) {
    const derived = normalizeOrigin(`${proto}://${host}`);
    if (derived) {
      allowed.add(derived);
    }
  }

  const reqOrigin = normalizeOrigin(request.url);
  if (reqOrigin) {
    allowed.add(reqOrigin);
  }

  return allowed;
}

/**
 * Enforces same-origin validation on mutating admin endpoints to mitigate CSRF.
 */
export function isSameOriginAdminRequest(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "same-site" && fetchSite !== "none") {
    return false;
  }

  const allowedOrigins = getAllowedRequestOrigins(request);
  const requestOrigin = normalizeOrigin(request.headers.get("origin"));
  if (requestOrigin) {
    return allowedOrigins.has(requestOrigin);
  }

  const refererOrigin = normalizeOrigin(request.headers.get("referer"));
  if (refererOrigin) {
    return allowedOrigins.has(refererOrigin);
  }

  return false;
}
