import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AdminAuthorizationError, requireAdminSession } from "@/lib/auth/admin";
import { isSameOriginAdminRequest } from "@/lib/auth/origin";
import { revalidatePublishedArticlePaths } from "@/lib/content/revalidation";
import { FirebaseConfigurationError } from "@/lib/firebase/config";
import {
  AlreadyPublishedError,
  ArticleNotFoundError,
  InvalidAuthorReferenceError,
  InvalidPublishTransitionError,
  publishAdminDraftArticle,
  PublishConflictError,
  PublishValidationError,
} from "@/lib/repositories/adminArticles";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOriginAdminRequest(request)) {
    return noStoreJson({ error: "Invalid request origin." }, 403);
  }

  try {
    await requireAdminSession();
  } catch (error) {
    if (error instanceof AdminAuthorizationError) {
      return noStoreJson({ error: error.message }, error.statusCode);
    }
    if (error instanceof FirebaseConfigurationError) {
      return noStoreJson({ error: "Service configuration unavailable." }, 503);
    }
    return noStoreJson({ error: "Unauthorized." }, 401);
  }

  let confirmed = false;
  try {
    const json = (await request.json()) as { confirm?: unknown };
    confirmed = Boolean(json && typeof json === "object" && json.confirm === true);
  } catch {
    return noStoreJson(
      { error: "Explicit confirmation payload ({ confirm: true }) is required." },
      400
    );
  }

  if (!confirmed) {
    return noStoreJson(
      { error: "Publishing requires explicit confirmation." },
      400
    );
  }

  try {
    const { id } = await params;
    const published = await publishAdminDraftArticle(id);
    const revalidatedPaths = revalidatePublishedArticlePaths(published);

    return noStoreJson(
      {
        article: published,
        revalidatedPaths,
      },
      200
    );
  } catch (error) {
    if (error instanceof AdminAuthorizationError) {
      return noStoreJson({ error: error.message }, error.statusCode);
    }
    if (error instanceof ArticleNotFoundError) {
      return noStoreJson({ error: error.message }, 404);
    }
    if (
      error instanceof AlreadyPublishedError ||
      error instanceof InvalidPublishTransitionError ||
      error instanceof PublishConflictError
    ) {
      return noStoreJson({ error: error.message }, 409);
    }
    if (
      error instanceof PublishValidationError ||
      error instanceof InvalidAuthorReferenceError ||
      error instanceof ZodError
    ) {
      return noStoreJson({ error: error.message }, 400);
    }
    if (error instanceof FirebaseConfigurationError) {
      return noStoreJson({ error: "Service configuration unavailable." }, 503);
    }
    return noStoreJson({ error: "Failed to publish article." }, 500);
  }
}
