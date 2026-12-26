import Link from "next/link";
import { Search } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { CATEGORIES } from "@/lib/categories";

const navItems = [
  ...CATEGORIES.map((category) => ({
    label: category.label,
    href: category.href,
  })),
  { label: "Archive", href: "/archive" },
  { label: "About", href: "/about" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <BrandMark ariaLabel="Spiral World Journal home" />
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link
            href="/search"
            className="header-search-link"
            aria-label="Search articles"
          >
            <Search size={14} aria-hidden="true" />
            <span>Search</span>
          </Link>
          <Link href="/#latest" className="header-cta">
            Explore articles <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
