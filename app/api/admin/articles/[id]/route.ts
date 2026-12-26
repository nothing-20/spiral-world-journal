import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AdminAuthorizationError, requireAdminSession } from "@/lib/auth/admin";
import { isSameOriginAdminRequest } from "@/lib/auth/origin";
import { FirebaseConfigurationError } from "@/lib/firebase/config";
import {
  ArticleNotFoundError,
  DraftOnlyModificationError,
  getAdminArticleById,
  InvalidAuthorReferenceError,
  SlugAlreadyExistsError,
  updateAdminDraftArticle,
} from "@/lib/repositories/adminArticles";
import { updateDraftArticleInputSchema } from "@/lib/schemas/article";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const article = await getAdminArticleById(id);

    if (!article) {
      return noStoreJson({ error: "Article not found." }, 404);
    }

    return noStoreJson({ article }, 200);
  } catch (error) {
    if (error instanceof AdminAuthorizationError) {
      return noStoreJson({ error: error.message }, error.statusCode);
    }
    if (error instanceof FirebaseConfigurationError) {
      return noStoreJson({ error: "Service configuration unavailable." }, 503);
    }
    return noStoreJson({ error: "Failed to retrieve article." }, 500);
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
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

  let rawBody: Record<string, unknown>;
  try {
    const json = await request.json();
    if (!json || typeof json !== "object" || Array.isArray(json)) {
      return noStoreJson({ error: "Invalid JSON payload." }, 400);
    }
    rawBody = json as Record<string, unknown>;
  } catch {
    return noStoreJson({ error: "Invalid JSON request body." }, 400);
  }

  if (rawBody.status !== undefined && rawBody.status !== "draft") {
    return noStoreJson(
      { error: "Article status cannot be changed to published or archived in this phase." },
      400
    );
  }

  const normalizedInput = {
    title: rawBody.title,
    slug: typeof rawBody.slug === "string" ? rawBody.slug.trim().toLowerCase() : rawBody.slug,
    excerpt: rawBody.excerpt,
    categoryId: rawBody.categoryId,
    tags: Array.isArray(rawBody.tags) ? rawBody.tags : [],
    bodyMarkdown: rawBody.bodyMarkdown,
    authorId: rawBody.authorId,
    coverImage: rawBody.coverImage,
    coverAlt: rawBody.coverAlt,
    imageCredit: typeof rawBody.imageCredit === "string" ? rawBody.imageCredit : "",
    status: "draft" as const,
    featured: Boolean(rawBody.featured),
    references: Array.isArray(rawBody.references) ? rawBody.references : [],
    readingTime:
      typeof rawBody.readingTime === "number"
        ? rawBody.readingTime
        : Number(rawBody.readingTime),
    seoTitle: typeof rawBody.seoTitle === "string" ? rawBody.seoTitle : undefined,
    metaDescription:
      typeof rawBody.metaDescription === "string" ? rawBody.metaDescription : undefined,
  };

  const parsed = updateDraftArticleInputSchema.safeParse(normalizedInput);
  if (!parsed.success) {
    return noStoreJson(
      {
        error: parsed.error.issues[0]?.message ?? "Validation failed.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      400
    );
  }

  try {
    const { id } = await params;
    const updated = await updateAdminDraftArticle(id, parsed.data);
    return noStoreJson({ article: updated }, 200);
  } catch (error) {
    if (error instanceof ArticleNotFoundError) {
      return noStoreJson({ error: error.message }, 404);
    }
    if (error instanceof DraftOnlyModificationError) {
      return noStoreJson({ error: error.message }, 403);
    }
    if (error instanceof SlugAlreadyExistsError) {
      return noStoreJson({ error: error.message }, 409);
    }
    if (error instanceof InvalidAuthorReferenceError) {
      return noStoreJson({ error: error.message }, 400);
    }
    if (error instanceof ZodError) {
      return noStoreJson({ error: error.issues[0]?.message ?? "Invalid data." }, 400);
    }
    return noStoreJson({ error: "Failed to update draft article." }, 500);
  }
}
