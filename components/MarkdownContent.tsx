import type { ReactNode } from "react";
import Markdown, { defaultUrlTransform, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { createHeadingIdGenerator } from "@/lib/content/markdown";

function extractPlainText(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(extractPlainText).join("");
  }
  if (
    children &&
    typeof children === "object" &&
    "props" in children &&
    children.props &&
    typeof children.props === "object" &&
    "children" in children.props
  ) {
    return extractPlainText((children.props as { children?: ReactNode }).children);
  }
  return "";
}

type MarkdownContentProps = {
  markdown: string;
};

export function MarkdownContent({ markdown }: MarkdownContentProps) {
  const nextHeadingId = createHeadingIdGenerator();

  const components: Components = {
    // Promote body H1 to H2 so the article page maintains a single top-level H1.
    h1: ({ children }) => {
      const id = nextHeadingId(extractPlainText(children));
      return <h2 id={id}>{children}</h2>;
    },
    h2: ({ children }) => {
      const id = nextHeadingId(extractPlainText(children));
      return <h2 id={id}>{children}</h2>;
    },
    h3: ({ children }) => {
      const id = nextHeadingId(extractPlainText(children));
      return <h3 id={id}>{children}</h3>;
    },
    table: ({ children }) => (
      <div className="table-scroll">
        <table>{children}</table>
      </div>
    ),
    a: ({ href, children }) => {
      const safeHref = href ? defaultUrlTransform(href) : "";
      const isExternal =
        safeHref.startsWith("http://") || safeHref.startsWith("https://");

      return (
        <a
          href={safeHref || "#"}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
        >
          {children}
        </a>
      );
    },
    img: ({ src, alt, title }) => {
      if (!src || typeof src !== "string") return null;
      const safeSrc = defaultUrlTransform(src);
      if (!safeSrc) return null;
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={safeSrc} alt={alt ?? ""} title={title} loading="lazy" />;
    },
  };

  return (
    <Markdown remarkPlugins={[remarkGfm]} components={components}>
      {markdown}
    </Markdown>
  );
}
