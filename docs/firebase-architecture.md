# Spiral World Journal — Firebase Content Architecture

This document describes the Phase 2 Firebase backend architecture for **Spiral World Journal** (`blog.spiralworld.in`).

## 1. Firestore Collections

- **`articles/{articleId}`**
  - Stores article metadata, Markdown body (`bodyMarkdown`), category (`Technology`, `Science`, `Education`), `tags`, `references`, `readingTime`, `authorId`, `coverImage`, `coverAlt`, `imageCredit`, `status` (`draft` | `published` | `archived`), `featured`, and Firestore `Timestamp` fields (`publishedAt`, `updatedAt`, `createdAt`).
- **`authors/{authorId}`**
  - Stores author profiles (`name`, `slug`, `bio`, `profileImage`, `role`).
- **`adminUsers/{uid}`**
  - Stores explicit editorial administrators keyed by Firebase Auth `uid` (`email`, `role`: `editor` | `admin` | `super_admin`, `active`: `boolean`, `displayName`).
  - Client writes are blocked in `firestore.rules`. Admin users must be provisioned through the Firebase Console or trusted Admin scripts.
- **`slugReservations/{slug}`**
  - Enforces URL slug uniqueness across `articles/` using Firestore transactions (`createArticleWithSlugReservation` in `lib/repositories/adminArticles.ts`).

## 2. Firebase Storage Path Conventions

- `articles/covers/{articleSlug}/{filename}` — Article hero/cover images
- `articles/content/{articleSlug}/{filename}` — Inline article figures and diagrams
- `authors/profiles/{authorSlug}/{filename}` — Author profile portraits

Uploads are validated both via Zod (`lib/firebase/storage.ts`) and `storage.rules` (max 5 MB, MIME types `image/jpeg`, `image/png`, `image/webp`, `image/avif`, authorized admins only).

## 3. Admin Authentication Flow (Foundation)

1. A pre-provisioned administrator signs in with Firebase Authentication (Email/Password) on the future login route.
2. The client obtains a Firebase ID token and sends it over HTTPS to a future server-side session endpoint.
3. `createAdminSessionFromIdToken()` in `lib/auth/admin.ts` verifies the ID token (`verifyIdToken(idToken, true)`), verifies that `email_verified === true`, and checks `adminUsers/{uid}` (or optional `ADMIN_ALLOWED_EMAILS` bootstrap allowlist).
4. If authorized, Firebase Admin SDK mints an HTTP-only, `SameSite=Lax` session cookie (`swj_admin_session`, 5-day TTL).
5. Protected server routes and Server Actions call `requireAdminSession()` before touching privileged data.
6. Logout clears the cookie and calls `revokeAdminSession(uid)` to invalidate refresh tokens.

> **Important:** The Firebase Admin SDK bypasses Firestore Security Rules, so every future admin route and Server Action must call `requireAdminSession()` before reading drafts or mutating data.

## 4. Local Development & Fallback Behavior

- When Firebase Admin environment variables are absent, `isFirebaseAdminConfigured()` returns `false`.
- Public routes (`/` and `/articles/[slug]`) fall back to the local sample articles in `lib/posts.ts` via `lib/content/fallbackArticles.ts`, and display an explicit preview notice indicating fallback sample content is active.
- When Firebase Admin is configured, public routes query Firestore strictly with `status == "published"` and never mix sample placeholder articles into live publication results.

## 5. Manual Firebase Console Setup Checklist

1. Create a Firebase project dedicated to `blog.spiralworld.in`.
2. Enable **Authentication → Sign-in method → Email/Password** (leave public registration disabled in the app).
3. Create a **Cloud Firestore** database in production mode.
4. Enable **Firebase Storage**.
5. Register a Web App in Project Settings and copy its values into `NEXT_PUBLIC_FIREBASE_*` in `.env.local`.
6. Generate a Service Account private key in **Project Settings → Service accounts** and place `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, and `FIREBASE_ADMIN_PRIVATE_KEY` into server-only `.env.local` (never commit `.env.local`).
7. Create your first Firebase Auth user, verify their email, and add a matching `adminUsers/{uid}` document (`{ email, role: "super_admin", active: true }`).
8. Review and deploy `firestore.rules`, `firestore.indexes.json`, and `storage.rules` via Firebase CLI (`firebase deploy --only firestore,storage`) when ready.

## 6. Content Caching, ISR, and Planned On-Demand Revalidation

- **Current ISR baseline (60s):** `app/archive/page.tsx`, `app/categories/[slug]/page.tsx`, `app/tags/[tag]/page.tsx`, and `app/articles/[slug]/page.tsx` export `revalidate = 60` so newly published Firestore changes appear within one minute without requiring a full Vercel rebuild.
- **Dynamic discovery routes:** `app/page.tsx` (reads `searchParams` for `?category=` filtering), `app/search/page.tsx` (reads `?q=`), `app/sitemap.ts`, and `app/feed.xml/route.ts` remain dynamically rendered (`force-dynamic` or request-time) so indexable discovery endpoints stay current.
- **Future on-demand revalidation (Admin Dashboard phase):** When publishing, updating, unpublishing, or archiving an article via authenticated server routes, call Next.js `revalidatePath()` for:
  - `/`
  - `/archive`
  - `/categories/${categorySlug}`
  - `/tags/${tagSlug}` for affected tags
  - `/articles/${articleSlug}`
  - `/sitemap.xml` and `/feed.xml`
  This will provide immediate cache invalidation upon editorial action while keeping 60s ISR as a safety net.
