# Spiral World Journal — Pre-Launch Quality Audit

**Publication:** Spiral World Journal (`https://blog.spiralworld.in`)  
**Stack:** Next.js 15 App Router, React 19, TypeScript, Plain CSS, Firebase Architecture (pending project setup)  
**Audit Scope:** Phases 1–5 source code, production build (`next start`), HTTP/HTML route inspection, SEO/JSON-LD/XML validation, security rules, policy content, and accessibility/CSS inspection.  
**Code Changes Made:** None (strictly read-only inspection; this report is the only file written).

---

## 1. Executive Summary & Overall Quality Assessment

- **Overall Readiness:** **Pre-launch ready for fallback/staging preview; medium-priority hardening recommended before live Firebase production launch.**
- **Automated Verification Summary:**
  - `npm run lint`, `npx tsc --noEmit`, and `npm run build` passed cleanly after Phase 5 (40 static/SSG/dynamic pages generated).
  - Live HTTP verification against `next start` confirmed `200 OK` across all 25 tested public/query routes, `404` across 4 invalid routes, `0` broken links across 36 unique internal paths, valid XML for `/sitemap.xml` and `/feed.xml`, valid `/robots.txt`, valid JSON-LD on `/` and all 6 article pages, and `200 OK` from `/_next/image` optimization.
- **Visual Browser Testing Status:** **NOT VERIFIED.** An actual Chrome/mobile browser session could not connect via Chrome DevTools (`DevToolsActivePort` unavailable on the host). Desktop and mobile layout observations below are derived solely from static CSS and HTML inspection.

---

## 2. Verified Issues vs. Potential Risks

### A. Verified Issues (Observed Directly in Code & Live Responses)

| Severity | Finding | Evidence (File & Line Numbers) |
| :--- | :--- | :--- |
| **Medium** | **Missing favicon (`GET /favicon.ico` → `404`)** | No `public/` directory, `app/favicon.ico`, or `app/icon.svg` exists. Live HTTP check returned `404`. |
| **Medium** | **Heading hierarchy skips `<h2>` (`h1` → `h3`) on `/categories/[slug]`, `/tags/[tag]`, and `/search`** | `app/categories/[slug]/page.tsx:70` (`<h1>`), `app/tags/[tag]/page.tsx:66` (`<h1>`), `app/search/page.tsx:67` (`<h1>`) render `components/ArticleCard.tsx:35` (`<h3>`) directly with no intervening `<h2>`. Verified in live HTML (`h1 -> h3 -> h3 -> ...`). |
| **Medium** | **Static prerendering of `/archive`, `/categories/[slug]`, and `/tags/[tag]` without `revalidate`** | `app/archive/page.tsx:41`, `app/categories/[slug]/page.tsx:14–16`, and `app/tags/[tag]/page.tsx:14–17` export no `revalidate` or `dynamic` option. `next build` emits `○ /archive` and `● /categories/[slug]`, `● /tags/[tag]`, meaning newly published Firestore articles will not appear on those pages until a redeploy once Firebase is enabled. |
| **Medium** | **Twitter `summary_large_image` without an image on static/collection pages** | `lib/seo/metadata.ts:21–26`, `app/archive/page.tsx:22–26`, `app/categories/[slug]/page.tsx:39–43`, `app/tags/[tag]/page.tsx:41–45`, and `app/search/page.tsx:30–34` specify `card: "summary_large_image"` without `images`. |
| **Minor** | **Duplicate Unsplash hero & article cover image** | `lib/seo/constants.ts:7–8` (`SITE_HERO_IMAGE_URL`) and `lib/posts.ts:57` (`how-does-the-internet-work`) reference the same `photo-1451187580459-43490279c0fa` image URL. |
| **Minor** | **Newsletter placeholder uses `Search` icon instead of a mail icon** | `app/page.tsx:266–268` renders `<Search size={19} />` inside `.newsletter-placeholder`. |
| **Minor** | **No `app/error.tsx` runtime error boundary** | `app/` contains `app/not-found.tsx` (`1–25`) but no `app/error.tsx` fallback for unexpected runtime/Firestore failures. |
| **Minor** | **No HTTP security headers configured in Next.js config** | `next.config.ts:3–16` configures `images.remotePatterns` without `headers()` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`). |

### B. Potential Risks (Static Inspection / Future Production Scenarios)

| Severity | Potential Risk | Evidence (File & Line Numbers) |
| :--- | :--- | :--- |
| **Medium** | **Wide Markdown `<table>` overflow on narrow mobile screens** | `app/globals.css:1109–1128` sets `.article-body table { width: 100%; }` without a horizontally scrollable wrapper or `overflow-x: auto` container (unlike `pre` at `app/globals.css:1093–1101`). |
| **Medium** | **Duplicate `<h1>` if Markdown body contains `# Heading`** | `components/MarkdownContent.tsx:34–42` customizes `h2` and `h3` anchors but leaves Markdown `h1` unmapped inside `.article-body`, which would emit a second `<h1>` beneath `app/articles/[slug]/page.tsx:108`. |
| **Medium** | **Mobile visual layout & overflow unverified in live browser** | **NOT VERIFIED** in Chrome/mobile emulator (see Section 6). |
| **Minor** | **Small mobile typography and tap targets** | `app/globals.css:571–578` (`.category-topics` `8px`), `app/globals.css:422–427` (`.section-index` `9px`), `app/globals.css:1543–1567` (`.main-nav a` and `.header-cta` `10px` at `<=700px`), and `app/globals.css:1577–1579` (`.hero-copy h1` `48px` at `<=700px`). |
| **Minor** | **Tablet margin on `.simple-content` between `701px` and `900px`** | `app/globals.css:818–821` keeps `margin: 60px 0 0 18%` down to `701px`; it only resets to `margin: 42px 0 0` at `<=700px` (`app/globals.css:1716–1718`). |
| **Info** | **`ADMIN_ALLOWED_EMAILS` bootstrap fallback** | `lib/auth/admin.ts:106–114` permits sign-in via `ADMIN_ALLOWED_EMAILS` when an `adminUsers/{uid}` record does not exist yet. Safe when empty; should be cleared once `adminUsers/` documents are seeded. |

---

## 3. Functional & SEO Verification Results

### A. Route, Link, and Endpoint Verification (Live `next start`)

- **Public pages (`200 OK`):** `/`, `/?category=technology`, `/about`, `/contact`, `/editorial-policy`, `/corrections-policy`, `/privacy-policy`, `/terms`, `/disclaimer`, `/affiliate-disclosure`, `/archive`, `/search`, `/search?q=neural`, `/search?q=zzzznotfound`, `/categories/technology` (3 cards), `/categories/science` (1 card), `/categories/education` (2 cards), `/tags/artificial-intelligence` (2 cards), `/tags/learning`, and all 6 `/articles/[slug]` pages.
- **404 handling (`404`):** `/nonexistent-page`, `/categories/invalid`, `/tags/invalid-tag`, and `/articles/nonexistent-slug` all returned `404` via `app/not-found.tsx`.
- **Internal link integrity:** All `36` unique internal path targets discovered across tested pages resolved to `200 OK`.
- **Search behavior:** `/search?q=neural` returned `1` matching article (`How Do Large Language Models Actually Work?`); `/search?q=zzzznotfound` rendered the empty-results state and `"Clear search"` control (`components/ArticleSearch.tsx:142–164`).
- **Related articles:** `/articles/what-is-artificial-intelligence` rendered Related Articles excluding itself; `/articles/satellites-stay-in-orbit` rendered the empty-state message (`app/articles/[slug]/page.tsx:218–227`) because no other article shares its category or tags.
- **Image optimization:** `/_next/image` fetched and optimized the Unsplash hero image (`200 OK`, `image/jpeg`, `66,092` bytes).

### B. SEO, Sitemap, RSS, and JSON-LD Inspection

- **Canonical URLs & Titles:** Every page emits a canonical URL rooted at `https://blog.spiralworld.in`. Query variants `/?category=technology` and `/search?q=...` correctly canonicalize to `/` and `/search` respectively, and `/search` includes `robots: noindex, follow` (`app/search/page.tsx:20–23`).
- **Sitemap (`/sitemap.xml`):** Valid XML (`200 OK`) listing the `10` static public routes (`/`, `/archive`, `/about`, `/contact`, `/editorial-policy`, `/corrections-policy`, `/privacy-policy`, `/terms`, `/disclaimer`, `/affiliate-disclosure`), excluding `/search`, `/admin`, `/api`, and empty/unpublished dynamic routes (`app/sitemap.ts:12–93`).
- **Robots (`/robots.txt`):** `200 OK` (`text/plain`) allowing `/`, disallowing `/admin`, `/admin/`, `/api`, `/api/`, and declaring `Sitemap: https://blog.spiralworld.in/sitemap.xml` (`app/robots.ts:4–14`).
- **RSS Feed (`/feed.xml`):** `200 OK` (`application/rss+xml; charset=utf-8`), valid RSS 2.0 XML `<channel>` without fake dates (`app/feed.xml/route.ts:19–71`).
- **JSON-LD:** Valid JSON-LD (`Organization` + `WebSite` on `/` via `app/page.tsx:71`; `Article` on all 6 `/articles/[slug]` pages via `app/articles/[slug]/page.tsx:96`) with no fabricated `datePublished` or `dateModified` on fallback items (`lib/seo/structuredData.ts:59–66`).

---

## 4. Security & Configuration Review

- **Environment & Secrets:** Only `.env.example` is present in the workspace; `.gitignore:5–6` ignores `.env*` while tracking `!.env.example`. No secrets or environment values appear in source code or `.next/static` (`0` matches for `FIREBASE_ADMIN`, `PRIVATE_KEY`, `firebase-admin`, or `ADMIN_ALLOWED_EMAILS`).
- **Client/Server Separation:**
  - `lib/firebase/admin.ts:1`, `lib/auth/admin.ts:1`, `lib/repositories/articles.ts:1`, `lib/repositories/authors.ts:1`, `lib/repositories/adminArticles.ts:1`, and `lib/content/publicContent.ts:1` all enforce `import "server-only"`.
  - `lib/firebase/client.ts:13–18` rejects server-side execution (`typeof window === "undefined"`).
  - `lib/firebase/admin.ts:62–70` fails closed if `FIREBASE_ADMIN_PROJECT_ID` differs from `NEXT_PUBLIC_FIREBASE_PROJECT_ID`.
- **Firestore & Storage Rules (Not Deployed):**
  - `firestore.rules:16–45`: Public article reads require `resource.data.status == 'published'`; `adminUsers/` client writes are disabled (`allow write: if false`); `slugReservations/` is admin-only; unmatched paths deny all access.
  - `storage.rules:14–43`: Public reads are scoped to `articles/covers/`, `articles/content/`, and `authors/profiles/`; writes require `isAuthorizedAdmin()` + `<= 5 MB` + `image/(jpeg|png|webp|avif)`; unmatched paths deny all access.
- **Note on Future Admin Routes:** Because Firebase Admin SDK bypasses Security Rules, all future `/api/admin/*` handlers and admin Server Actions must call `requireAdminSession()` (`lib/auth/admin.ts:178–191`).

---

## 5. Content & Policy Review

- **Placeholder & Accuracy Discipline:**
  - `/contact` (`app/contact/page.tsx:26–34`) clearly states contact details are pending pre-launch configuration; no fake email address or non-functional form is present.
  - `/privacy-policy` (`app/privacy-policy/page.tsx:23–67`) accurately states that reader Firebase Auth, Google Analytics, newsletter collection, and tracking cookies are not currently active, and explains hosting technical logs and future update commitments.
  - `/affiliate-disclosure` (`app/affiliate-disclosure/page.tsx:23–30`) explicitly states no active affiliate partnerships currently exist.
  - Sample fallback articles are explicitly labeled on `/` (`app/page.tsx:244–251`), `/archive` (`app/archive/page.tsx:78–80`, `141–146`), and `/articles/[slug]` (`app/articles/[slug]/page.tsx:188–193`) with no invented publication dates.

---

## 6. Mobile & Visual Inspection Results

- **Visual Rendering Status:** **NOT VERIFIED** (desktop and mobile viewports were not rendered in a live browser due to unavailable Chrome DevTools automation).
- **Static CSS Findings (`app/globals.css`):**
  - Responsive single-column grids and wrapped mobile navigation are implemented under `@media (max-width: 900px)` (`1485–1510`) and `@media (max-width: 700px)` (`1512–1787`).
  - `.hero-section` (`184`) sets `overflow: hidden` to contain decorative `.orbit` (`287–307`) and `.hero-side-note` (`309–317`) positioning.
  - Potential mobile issues flagged for fix/live check: un-wrapped `.article-body table` (`1109–1128`), `48px` mobile `.hero-copy h1` (`1577–1579`), `18%` left margin on `.simple-content` at `701px–900px` (`818–821`), and `8px–10px` small UI/nav text (`422–427`, `571–578`, `1543–1567`).

---

## 7. Prioritized Action Plan

1. **Before Connecting Live Firebase:**
   - Add `export const revalidate = 60;` (or dynamic rendering) to `app/archive/page.tsx`, `app/categories/[slug]/page.tsx`, and `app/tags/[tag]/page.tsx` (and configure `revalidate` on `app/articles/[slug]/page.tsx`) so newly published Firestore articles appear without a rebuild.
   - Add `app/error.tsx` to handle unexpected server/Firestore errors gracefully.
2. **Before Public Launch:**
   - Add `app/icon.svg` / `public/favicon.ico` and a default Open Graph share image referenced by `lib/seo/metadata.ts`.
   - Fix `h1` → `h3` heading skips on `/categories/[slug]`, `/tags/[tag]`, and `/search` (e.g., parameterize `ArticleCard` heading tag `h2` vs `h3`), and map Markdown `h1` → `h2` in `components/MarkdownContent.tsx`.
   - Wrap Markdown tables in an `overflow-x: auto` container in `components/MarkdownContent.tsx` / `app/globals.css`, and add HTTP security headers in `next.config.ts`.
   - Replace the pre-launch contact placeholders (`/contact`, `/privacy-policy`, `/terms`) with verified contact details and replace Unsplash sample images with licensed/original media.
3. **Manual Verification & Next Phase:**
   - Visually inspect `/`, `/articles/[slug]`, `/search`, `/archive`, `/categories/*`, and `/about` in a real browser at `375px`, `768px`, and `1440px` viewports to close out the **NOT VERIFIED** visual check.
   - Proceed to Firebase Console setup, Admin Authentication login/session APIs, and the protected editorial dashboard.


---

## 8. Phase 5.6 Remediation Summary & Post-Fix Verification

The verified medium-priority and hardening items from Sections 2–7 have been implemented without altering the approved editorial design, Firebase Security Rules, or root domain configuration.

### A. Issues Fixed

1. **Branded SVG Favicon (`app/icon.svg`):**
   - Added a spiral-inspired SVG favicon using Next.js App Router's `app/icon.svg` file convention.
   - **ICO vs. SVG distinction:** Next.js emits `<link rel="icon" href="/icon.svg?..." type="image/svg+xml">` across every route, and `/icon.svg?<hash>` returns `200 OK` (`image/svg+xml`). A separate binary `.ico` file was not added, so legacy requests specifically to `/favicon.ico` still return `404` unless an `.ico` asset is added later.
2. **Heading Hierarchy (`components/ArticleCard.tsx`, `components/ArticleSearch.tsx`, `/categories/[slug]`, `/tags/[tag]`):**
   - Added `headingLevel?: "h2" | "h3"` (default `"h3"`) to `components/ArticleCard.tsx` and matched `.article-card-body h2` styling in `app/globals.css`.
   - Updated `/categories/[slug]`, `/tags/[tag]`, and `/search` to render card titles as `<h2>`, eliminating the `h1 -> h3` skip while preserving `h1 -> h2 -> h3` on `/` and `/articles/[slug]`.
3. **ISR & Content Revalidation Strategy:**
   - Added `export const revalidate = 60;` (60-second ISR) to `app/archive/page.tsx`, `app/categories/[slug]/page.tsx`, `app/tags/[tag]/page.tsx`, and `app/articles/[slug]/page.tsx` while keeping fallback behavior intact when Firebase is unconfigured.
   - Kept `app/page.tsx` and `app/search/page.tsx` request-time dynamic (`searchParams`), and `app/sitemap.ts` / `app/feed.xml/route.ts` `force-dynamic` so discovery endpoints always reflect live published content.
   - Documented future on-demand `revalidatePath()` invalidation for the Phase 6 Admin publishing workflow in `docs/firebase-architecture.md` (Section 6).
4. **Twitter Card Metadata Alignment:**
   - Updated `lib/seo/metadata.ts` (`buildStaticPageMetadata`) and `app/layout.tsx` to use `twitter: { card: "summary" }` on pages without dedicated images, refactored `/archive`, `/categories/[slug]`, `/tags/[tag]`, and `/search` to use `buildStaticPageMetadata`, and updated `app/articles/[slug]/page.tsx` to emit `summary_large_image` only when `article.coverImage` is present (`summary` otherwise).
   - Homepage (`/`) retains `summary_large_image` backed by `SITE_HERO_IMAGE_URL`.
5. **Markdown Table Overflow Wrapper (`components/MarkdownContent.tsx`, `app/globals.css`):**
   - Wrapped Markdown `<table>` elements in `<div className="table-scroll">` (`overflow-x: auto; max-width: 100%;`) so wide tables scroll horizontally within their container instead of overflowing narrow mobile viewports.
6. **Markdown H1 Promotion & TOC Parity (`lib/content/markdown.ts`, `components/MarkdownContent.tsx`):**
   - Mapped Markdown `#` (`h1`) to `<h2>` inside `MarkdownContent` and updated `extractMarkdownHeadings` to match `#{1,3}` (treating level `1` as level `2`), preserving deterministic TOC IDs and guaranteeing a single `<h1>` per article page.
7. **Branded Error Boundary (`app/error.tsx`):**
   - Added a Client Component `app/error.tsx` matching the editorial design with a `router.refresh()` + `reset()` retry button and no exposed stack traces or server error details.
8. **HTTP Security Headers (`next.config.ts`):**
   - Configured `headers()` for `/(.*)` with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
   - Configured `Strict-Transport-Security: max-age=31536000; includeSubDomains` conditionally only when `NODE_ENV === "production" && VERCEL === "1"` so HTTPS production enforces HSTS without breaking local HTTP `next start` previews.
   - Deliberately omitted a restrictive `Content-Security-Policy` in this phase so future Firebase Auth, Storage, Google Fonts, and Vercel integrations are not broken without dedicated CSP testing.

### B. Files Created & Modified in Phase 5.6

- **Created:** `app/icon.svg`, `app/error.tsx`
- **Modified:** `components/ArticleCard.tsx`, `components/ArticleSearch.tsx`, `components/MarkdownContent.tsx`, `lib/content/markdown.ts`, `lib/seo/metadata.ts`, `app/layout.tsx`, `app/archive/page.tsx`, `app/categories/[slug]/page.tsx`, `app/tags/[tag]/page.tsx`, `app/search/page.tsx`, `app/articles/[slug]/page.tsx`, `app/globals.css`, `next.config.ts`, `docs/firebase-architecture.md`, `docs/pre-launch-audit.md`

### C. Post-Remediation Test Results

1. `npm run lint` — **Passed** (exit code `0`, 0 errors, 0 warnings).
2. `npx tsc --noEmit` — **Passed** (exit code `0`).
3. `npm run build` — **Passed** (exit code `0`; `/archive`, `/articles/[slug]`, `/categories/[slug]`, and `/tags/[tag]` confirmed at `Revalidate: 1m, Expire: 1y`; `/icon.svg` built cleanly).
4. Live `next start` checks (`http://localhost:3000`):
   - **Favicon:** `<link rel="icon" href="/icon.svg?fe0c3972721e6991" ...>` present on `/`; `/icon.svg?fe0c3972721e6991` returned `200 OK` (`image/svg+xml`). `/favicon.ico` returned `404` (expected without a binary `.ico` file).
   - **Security Headers:** Verified `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Strict-Transport-Security` omitted locally over HTTP.
   - **Heading Hierarchy:** Verified `/` (`h1->h2->h3...`), `/search` (`h1->h2...`), `/categories/technology` (`h1->h2...`), `/tags/artificial-intelligence` (`h1->h2...`), `/articles/what-is-artificial-intelligence` (`h1->h2...->h3`), `/about` (`h1->h2...`), and `/archive` (`h1->h2...`).
   - **Twitter Metadata:** Verified `summary_large_image` + `twitter:image` on `/` and `/articles/what-is-artificial-intelligence`, and `summary` (no missing image) on `/search`, `/categories/technology`, `/tags/artificial-intelligence`, `/about`, and `/archive`.
   - **Markdown H1 Promotion, TOC, & Table Wrapper:** Verified via `extractMarkdownHeadings` + `react-markdown` SSR render test that `# Promoted Title` renders `<h2 id="promoted-title">` matching TOC `id: "promoted-title"`, and wide Markdown tables wrap in `<div class="table-scroll"><table>...</table></div>`.
5. **Visual Browser Testing:** **NOT VERIFIED** (Chrome DevTools remote debugging unavailable in this environment).

### D. Remaining Limitations & Open Items

- **Manual Browser Visual Check Still Needed:** Open `/`, `/articles/[slug]`, `/search`, `/archive`, and `/categories/technology` in desktop (`1440px`) and mobile (`375px`) viewports in Chrome/Edge DevTools to visually confirm layout and mobile font legibility.
- **Pre-Launch Content & Assets:** Replace placeholder contact notices (`/contact`, `/privacy-policy`, `/terms`), duplicate Unsplash stock image, newsletter `<Search />` placeholder icon, and optional legacy `/favicon.ico` / dedicated OG social share image before public launch.
- **Next Development Phase:** Firebase Console provisioning, Admin Authentication (`/admin/login` + `/api/admin/session`), and the protected Editorial Dashboard with on-demand `revalidatePath()` calls.
