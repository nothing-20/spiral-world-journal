export interface MarkdownHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function createHeadingIdGenerator() {
  const seen = new Map<string, number>();

  return (text: string): string => {
    const base =
      text
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "section";

    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const nextId = createHeadingIdGenerator();
  const lines = markdown.split(/\r?\n/);
  let inCodeFence = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("```") || line.startsWith("~~~")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    // Markdown H1 (#) is promoted to H2 in MarkdownContent so each page keeps a single H1.
    const match = /^(#{1,3})\s+(.+?)\s*#*$/.exec(line);
    if (!match) continue;

    const level: 2 | 3 = match[1].length === 3 ? 3 : 2;
    const text = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`]/g, "")
      .trim();

    if (!text) continue;

    const id = nextId(text);
    if (level === 2) {
      headings.push({ id, text, level });
    }
  }

  return headings;
}
