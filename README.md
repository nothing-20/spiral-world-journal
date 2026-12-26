# Spiral World Journal — Website Starter

An independent Next.js starter for `blog.spiralworld.in`. This is a separate application and is not connected to or configured to modify the existing `spiralworld.in` website.

## Requirements
- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build for production

```bash
npm run build
npm run start
```

## Current implementation
- Responsive editorial-style homepage
- Technology, Science and Education category entry points
- Featured article and article cards
- Dynamic article pages generated from `lib/posts.ts`
- About page
- Shared header and footer
- Basic metadata and page titles

## Important before public launch
- The article text is sample placeholder content. Research, fact-check, expand and cite every article before publishing.
- Add final Privacy Policy, Terms, Editorial Policy, Corrections Policy, Contact and Disclaimer pages.
- Replace placeholder newsletter section with a real, consent-based subscription service.
- Add Search Console and analytics after reviewing the applicable privacy requirements.
- Replace remote sample images with original or properly licensed assets and record their licences.
- Configure the production domain only in the new blog Vercel project. Do not change the existing root-domain deployment or DNS records.

## Add an article
Add an `Article` object to `lib/posts.ts`. The article route is generated automatically from its `slug`.
