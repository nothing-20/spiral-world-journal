import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CategoryId } from "@/lib/categories";

export interface ArticleCardItem {
  slug: string;
  title: string;
  excerpt: string;
  categoryId: CategoryId;
  readingTime: number;
  coverImage: string;
}

type ArticleCardProps = {
  article: ArticleCardItem;
  indexLabel?: string;
  headingLevel?: "h2" | "h3";
};

export function ArticleCard({
  article,
  indexLabel,
  headingLevel = "h3",
}: ArticleCardProps) {
  const HeadingTag = headingLevel;

  return (
    <Link href={`/articles/${article.slug}`} className="article-card">
      <div className="article-image">
        <Image
          src={article.coverImage}
          alt=""
          fill
          sizes="(max-width: 700px) 100vw, 33vw"
          className="cover-image"
        />
        {indexLabel && <span className="article-number">{indexLabel}</span>}
      </div>
      <div className="article-card-body">
        <span className="category-label">
          {article.categoryId} <span>·</span> {article.readingTime} min read
        </span>
        <HeadingTag className="article-card-title">{article.title}</HeadingTag>
        <p>{article.excerpt}</p>
        <span className="card-read">
          Explore article <ArrowUpRight size={15} />
        </span>
      </div>
    </Link>
  );
}
