import { NextResponse } from "next/server";
import { AdminAuthorizationError, requireAdminSession } from "@/lib/auth/admin";
import { FirebaseConfigurationError } from "@/lib/firebase/config";
import { isArticleSlugAvailable } from "@/lib/repositories/adminArticles";
import { SLUG_REGEX } from "@/lib/schemas/author";

export const dynamic = "force-dynamic";

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

export async function GET(request: Request) {
  try {
    await requireAdminSession();
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug")?.trim().toLowerCase() ?? "";
    const excludeId = searchParams.get("excludeId")?.trim() || undefined;

    if (!slug || !SLUG_REGEX.test(slug)) {
      return noStoreJson({ validFormat: false, available: false }, 200);
    }

    const available = await isArticleSlugAvailable(slug, excludeId);
    return noStoreJson({ validFormat: true, available }, 200);
  } catch (error) {
    if (error instanceof AdminAuthorizationError) {
      return noStoreJson({ error: error.message }, error.statusCode);
    }
    if (error instanceof FirebaseConfigurationError) {
      return noStoreJson({ error: "Service configuration unavailable." }, 503);
    }
    return noStoreJson({ error: "Unable to check slug availability." }, 500);
  }
}
