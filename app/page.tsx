import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronRight, Compass, Search } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { JsonLd } from "@/components/JsonLd";
import { CATEGORIES, findCategory } from "@/lib/categories";
import { getPublicJournalFeed } from "@/lib/content/publicContent";
import {
  buildAlternates,
  SITE_DEFAULT_TITLE,
  SITE_DESCRIPTION,
  SITE_HERO_IMAGE_URL,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/constants";
import { buildWebsiteJsonLd } from "@/lib/seo/structuredData";

type HomePageProps = {
  searchParams: Promise<{ category?: string }>;
};

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const { category: categoryParam } = await searchParams;
  const activeCategory = findCategory(categoryParam);

  const title = activeCategory
    ? `${activeCategory.fullName} | ${SITE_NAME}`
    : SITE_DEFAULT_TITLE;
  const description = activeCategory
    ? `${activeCategory.description} Clear explanations and guides in ${activeCategory.fullName} on ${SITE_NAME}.`
    : SITE_DESCRIPTION;

  return {
    title: activeCategory
      ? activeCategory.fullName
      : { absolute: SITE_DEFAULT_TITLE },
    description,
    alternates: buildAlternates("/"),
    openGraph: {
      type: "website",
      url: SITE_URL,
      title,
      description,
      images: [
        {
          url: SITE_HERO_IMAGE_URL,
          alt: "Earth at night seen from space",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SITE_HERO_IMAGE_URL],
    },
  };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { category: categoryParam } = await searchParams;
  const activeCategory = findCategory(categoryParam);
  const feed = await getPublicJournalFeed({ categoryId: activeCategory?.id });

  const numberOffset = activeCategory ? 1 : 2;
  const featuredArticle = feed.featuredArticle;

  return (
    <>
      <JsonLd data={buildWebsiteJsonLd()} />
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-line" /> INDEPENDENT KNOWLEDGE JOURNAL
            </div>
            <h1>
              Ideas that make the world <em>easier to understand.</em>
            </h1>
            <p className="hero-description">
              Thoughtful explanations of technology, science and education — written for curious minds, wherever they are.
            </p>
            <div className="hero-actions">
              <Link href="#latest" className="button button-dark">
                Explore the journal <ArrowUpRight size={17} />
              </Link>
              <Link href="/about" className="text-link">
                Our purpose <ChevronRight size={16} />
              </Link>
            </div>
            <div className="hero-note">
              <span className="note-dot" /> Knowledge without unnecessary complexity.
            </div>
          </div>
          <div className="hero-art-wrap">
            <div className="hero-art">
              <Image
                src={SITE_HERO_IMAGE_URL}
                alt="Earth at night seen from space"
                fill
                priority
                sizes="(max-width: 900px) 100vw, 48vw"
                className="cover-image"
              />
              <div className="hero-art-overlay" />
              <div className="hero-art-label">
                <span>01 / CURIOSITY</span>
                <span>THE WORLD, EXPLAINED</span>
              </div>
            </div>
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="hero-side-note">A JOURNAL FOR THE CURIOUS</div>
          </div>
        </div>
      </section>

      <section className="intro-strip">
        <div className="container intro-inner">
          <span className="intro-label">OUR POINT OF VIEW</span>
          <p>
            Complex ideas deserve <strong>clear explanations.</strong> We connect knowledge with the questions people actually ask.
          </p>
          <Compass className="intro-icon" strokeWidth={1.2} />
        </div>
      </section>

      <section className="container featured-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">START HERE</span>
            <h2>Featured reading</h2>
          </div>
          <span className="section-index">01 — EDITOR&apos;S PICK</span>
        </div>
        {featuredArticle ? (
          <Link href={`/articles/${featuredArticle.slug}`} className="featured-card">
            <div className="featured-image">
              <Image
                src={featuredArticle.coverImage}
                alt={featuredArticle.coverAlt}
                fill
                sizes="(max-width: 800px) 100vw, 50vw"
                className="cover-image"
              />
            </div>
            <div className="featured-content">
              <span className="category-label">
                {featuredArticle.categoryId} <span>·</span> BEGINNER&apos;S GUIDE
              </span>
              <h3>{featuredArticle.title}</h3>
              <p>{featuredArticle.excerpt}</p>
              <span className="read-link">
                Read the introduction <ArrowUpRight size={17} />
              </span>
              <span className="featured-meta">
                <BookOpen size={14} /> {featuredArticle.readingTime} min read
              </span>
            </div>
          </Link>
        ) : (
          <div className="editorial-note">
            <strong>No featured article published yet</strong>
            <p>
              Publish an article in Firestore with <code>status: &quot;published&quot;</code> to feature it here.
            </p>
          </div>
        )}
      </section>

      <section className="category-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THREE WAYS TO EXPLORE</span>
              <h2>Follow your curiosity.</h2>
            </div>
            <span className="section-index">02 — THE JOURNAL</span>
          </div>
          <div className="category-grid">
            {CATEGORIES.map((category, index) => (
              <Link
                href={category.href}
                className={`category-card category-card-${index + 1}`}
                key={category.id}
              >
                <span className="category-number">0{index + 1}</span>
                <div>
                  <h3>{category.label}</h3>
                  <p>{category.description}</p>
                  <span className="category-topics">{category.topics}</span>
                </div>
                <ArrowUpRight className="category-arrow" size={20} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container latest-section" id="latest">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {activeCategory ? activeCategory.fullName.toUpperCase() : "THE READING ROOM"}
            </span>
            <h2>{activeCategory ? `${activeCategory.label} articles.` : "Explore the journal."}</h2>
          </div>
          <span className="section-index">
            {activeCategory ? (
              <Link href="/#latest" className="filter-reset-link">
                View all articles
              </Link>
            ) : (
              "03 — MORE TO DISCOVER"
            )}
          </span>
        </div>

        {feed.articles.length > 0 ? (
          <div className="article-grid">
            {feed.articles.map((article, index) => (
              <ArticleCard
                key={article.slug}
                article={article}
                indexLabel={String(index + numberOffset).padStart(2, "0")}
              />
            ))}
          </div>
        ) : (
          <div className="editorial-note">
            <strong>No published articles found</strong>
            <p>
              {activeCategory
                ? `There are currently no published articles in ${activeCategory.fullName}.`
                : "There are currently no published articles available."}
            </p>
          </div>
        )}

        {feed.isFallback && (
          <div className="editorial-note fallback-notice">
            <strong>Sample preview content</strong>
            <p>
              Firebase is not configured in this environment, so local starter sample articles are shown for preview only.
            </p>
          </div>
        )}
      </section>

      <section className="newsletter-section">
        <div className="container newsletter-inner">
          <div>
            <span className="eyebrow eyebrow-light">A NOTE FOR THE CURIOUS</span>
            <h2>
              Keep your curiosity
              <br />
              <em>in motion.</em>
            </h2>
            <p>
              Thoughtful ideas and new explanations, delivered when we have something worth sharing.
            </p>
          </div>
          <div className="newsletter-placeholder">
            <span className="newsletter-icon">
              <Search size={19} />
            </span>
            <strong>The Journal Letter</strong>
            <span>Newsletter sign-up will be available soon.</span>
            <span className="newsletter-small">No noise. Just worthwhile reading.</span>
          </div>
        </div>
      </section>
    </>
  );
}
