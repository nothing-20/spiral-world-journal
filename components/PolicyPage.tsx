import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

type PolicyPageProps = {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  lastUpdated?: string;
  children: ReactNode;
};

export function PolicyPage({
  eyebrow,
  title,
  lead,
  lastUpdated,
  children,
}: PolicyPageProps) {
  return (
    <article className="container simple-page">
      <Link href="/" className="back-link policy-back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Back to the journal
      </Link>
      <header className="policy-header">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p className="simple-lead">{lead}</p>
        {lastUpdated && (
          <p className="policy-updated">Status: {lastUpdated}</p>
        )}
      </header>
      <div className="simple-content">{children}</div>
    </article>
  );
}
