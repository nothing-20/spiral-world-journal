import { getAllPublishedPublicArticles } from "@/lib/content/publicContent";
import {
  RSS_FEED_PATH,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/constants";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const publishedArticles = await getAllPublishedPublicArticles();
  const feedUrl = `${SITE_URL}${RSS_FEED_PATH}`;

  const latestArticleDate = publishedArticles.reduce<Date | null>(
    (latest, article) => {
      const candidate = article.publishedAt ?? article.updatedAt;
      if (!candidate) return latest;
      if (!latest || candidate > latest) return candidate;
      return latest;
    },
    null
  );

  const itemsXml = publishedArticles
    .map((article) => {
      const articleUrl = `${SITE_URL}/articles/${article.slug}`;
      const authorName = article.author?.name?.trim();
      const pubDateTag = article.publishedAt
        ? `\n      <pubDate>${article.publishedAt.toUTCString()}</pubDate>`
        : "";
      const creatorTag = authorName
        ? `\n      <dc:creator>${escapeXml(authorName)}</dc:creator>`
        : "";

      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(articleUrl)}</link>
      <guid isPermaLink="true">${escapeXml(articleUrl)}</guid>
      <description>${escapeXml(article.excerpt)}</description>
      <category>${escapeXml(article.categoryId)}</category>${pubDateTag}${creatorTag}
    </item>`;
    })
    .join("\n");

  const lastBuildDateTag = latestArticleDate
    ? `\n    <lastBuildDate>${latestArticleDate.toUTCString()}</lastBuildDate>`
    : "";

  const itemsBlock = itemsXml ? `\n${itemsXml}` : "";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />${lastBuildDateTag}${itemsBlock}
  </channel>
</rss>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
