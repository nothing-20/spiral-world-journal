import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AdminAuthorizationError, requireAdminSession } from "@/lib/auth/admin";
import { isSameOriginAdminRequest } from "@/lib/auth/origin";
import { FirebaseConfigurationError } from "@/lib/firebase/config";
import {
  createArticleWithSlugReservation,
  InvalidAuthorReferenceError,
  listAdminArticles,
  SlugAlreadyExistsError,
} from "@/lib/repositories/adminArticles";
import { createArticleInputSchema } from "@/lib/schemas/article";
import { ARTICLE_STATUSES, type ArticleStatus } from "@/lib/types/article";

export const dynamic = "force-dynamic";

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

function parseStatusFilter(raw: string | null): ArticleStatus | undefined {
  if (!raw || raw === "all") return undefined;
  return (ARTICLE_STATUSES as readonly string[]).includes(raw)
    ? (raw as ArticleStatus)
    : undefined;
}

export async function GET(request: Request) {
  try {
    await requireAdminSession();

    const { searchParams } = new URL(request.url);
    const status = parseStatusFilter(searchParams.get("status"));
    const search = searchParams.get("q") ?? undefined;

    const articles = await listAdminArticles({ status, search });
    return noStoreJson({ articles }, 200);
  } catch (error) {
    if (error instanceof AdminAuthorizationError) {
      return noStoreJson({ error: error.message }, error.statusCode);
    }
    if (error instanceof FirebaseConfigurationError) {
      return noStoreJson({ error: "Service configuration unavailable." }, 503);
    }
    return noStoreJson({ error: "Unable to load articles." }, 500);
  }
}

export async function POST(request: Request) {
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

  if (
    rawBody.status !== undefined &&
    rawBody.status !== "draft"
  ) {
    return noStoreJson(
      { error: "Publishing is disabled in this phase. Articles must be saved as drafts." },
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
    publishedAt: null,
    references: Array.isArray(rawBody.references) ? rawBody.references : [],
    readingTime:
      typeof rawBody.readingTime === "number"
        ? rawBody.readingTime
        : Number(rawBody.readingTime),
    seoTitle: typeof rawBody.seoTitle === "string" ? rawBody.seoTitle : undefined,
    metaDescription:
      typeof rawBody.metaDescription === "string" ? rawBody.metaDescription : undefined,
  };

  const parsed = createArticleInputSchema.safeParse(normalizedInput);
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
    const created = await createArticleWithSlugReservation(parsed.data);
    return noStoreJson({ article: created }, 201);
  } catch (error) {
    if (error instanceof SlugAlreadyExistsError) {
      return noStoreJson({ error: error.message }, 409);
    }
    if (error instanceof InvalidAuthorReferenceError) {
      return noStoreJson({ error: error.message }, 400);
    }
    if (error instanceof ZodError) {
      return noStoreJson({ error: error.issues[0]?.message ?? "Invalid data." }, 400);
    }
    return noStoreJson({ error: "Failed to save draft article." }, 500);
  }
}
