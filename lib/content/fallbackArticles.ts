import { DEFAULT_EDITORIAL_AUTHOR } from "@/lib/repositories/authors";
import { articles as sampleArticles, type Article as SampleArticle } from "@/lib/posts";
import type { PublicArticle } from "@/lib/types/article";

function parseReadingMinutes(readTime: string): number {
  const match = readTime.match(/\d+/);
  const parsed = match ? Number.parseInt(match[0], 10) : 5;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
}

function sampleBodyToMarkdown(body: SampleArticle["body"]): string {
  return body
    .map((section) => {
      const heading = section.heading ? `## ${section.heading}\n\n` : "";
      return `${heading}${section.paragraphs.join("\n\n")}`;
    })
    .join("\n\n");
}

export function getFallbackPublicArticles(): PublicArticle[] {
  const fallbackEpoch = new Date(0);

  return sampleArticles.map((sample) => ({
    id: `fallback-${sample.slug}`,
    title: sample.title,
    slug: sample.slug,
    excerpt: sample.excerpt,
    categoryId: sample.category,
    tags: sample.tags ?? [],
    bodyMarkdown: sampleBodyToMarkdown(sample.body),
    authorId: DEFAULT_EDITORIAL_AUTHOR.id,
    coverImage: sample.image,
    coverAlt:
      sample.slug === "what-is-artificial-intelligence"
        ? "Abstract artificial intelligence visual"
        : sample.title,
    imageCredit: "Sample placeholder image (Unsplash)",
    status: "draft",
    featured: Boolean(sample.featured),
    publishedAt: null,
    updatedAt: fallbackEpoch,
    createdAt: fallbackEpoch,
    references: [],
    readingTime: parseReadingMinutes(sample.readTime),
    source: "fallback",
    author: {
      ...DEFAULT_EDITORIAL_AUTHOR,
      name: sample.author,
    },
  }));
}
