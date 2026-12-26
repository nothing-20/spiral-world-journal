"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, RotateCcw } from "lucide-react";

type ErrorPageProps = {
  reset: () => void;
};

export default function ErrorPage({ reset }: ErrorPageProps) {
  const router = useRouter();

  function handleRetry() {
    router.refresh();
    reset();
  }

  return (
    <div className="container collection-page not-found-page">
      <span className="eyebrow">UNEXPECTED ERROR</span>
      <h1>
        Something went <em>wrong.</em>
      </h1>
      <p className="collection-lead">
        We encountered a temporary issue loading this page. Please try again or
        return to the journal homepage.
      </p>
      <div className="empty-state-actions">
        <button
          type="button"
          onClick={handleRetry}
          className="button button-dark error-retry-btn"
        >
          <RotateCcw size={15} aria-hidden="true" /> Try again
        </button>
        <Link href="/" className="text-link">
          <ArrowLeft size={15} aria-hidden="true" /> Back to homepage
        </Link>
      </div>
    </div>
  );
}
