import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container collection-page not-found-page">
      <span className="eyebrow">404 — NOT FOUND</span>
      <h1>
        This page could not be <em>found.</em>
      </h1>
      <p className="collection-lead">
        The article, category, or topic you requested is unavailable or has moved.
      </p>
      <div className="empty-state-actions">
        <Link href="/" className="button button-dark">
          <ArrowLeft size={16} /> Back to homepage
        </Link>
        <Link href="/search" className="text-link">
          <Search size={15} /> Search articles
        </Link>
        <Link href="/archive" className="text-link">
          Browse archive
        </Link>
      </div>
    </div>
  );
}
