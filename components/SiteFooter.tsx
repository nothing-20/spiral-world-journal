import Link from "next/link";
import { AnalyticsPreferencesButton } from "@/components/analytics/AnalyticsPreferencesButton";
import { BrandMark } from "@/components/BrandMark";
import { CATEGORIES } from "@/lib/categories";

const publicationLinks = [
  { label: "Contact", href: "/contact" },
  { label: "Editorial policy", href: "/editorial-policy" },
  { label: "Corrections policy", href: "/corrections-policy" },
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Terms of use", href: "/terms" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Affiliate disclosure", href: "/affiliate-disclosure" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div>
          <BrandMark className="footer-brand" />
          <p className="footer-tagline">Explore. Understand. Discover.</p>
          <p className="footer-description">
            Clear explanations for curious minds. Independent writing on technology, science and education.
          </p>
        </div>
        <div className="footer-links">
          <strong>Explore</strong>
          {CATEGORIES.map((category) => (
            <Link key={category.id} href={category.href}>
              {category.label}
            </Link>
          ))}
          <Link href="/archive">Archive</Link>
          <Link href="/search">Search</Link>
          <Link href="/about">About us</Link>
        </div>
        <div className="footer-links">
          <strong>Publication</strong>
          {publicationLinks.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Spiral World Journal. All rights reserved.</span>
        <span className="footer-bottom-right">
          <AnalyticsPreferencesButton />
          <span>Made for curious minds.</span>
        </span>
      </div>
    </footer>
  );
}
