export type CategoryId = "Technology" | "Science" | "Education";

export const CATEGORY_IDS = [
  "Technology",
  "Science",
  "Education",
] as const satisfies readonly CategoryId[];

export interface CategoryDefinition {
  id: CategoryId;
  slug: string;
  label: string;
  fullName: string;
  description: string;
  topics: string;
  href: string;
}

export const CATEGORIES: readonly CategoryDefinition[] = [
  {
    id: "Technology",
    slug: "technology",
    label: "Technology",
    fullName: "Technology & Innovation",
    description: "Understand the tools and ideas shaping tomorrow.",
    topics: "AI · Software · Cybersecurity",
    href: "/categories/technology",
  },
  {
    id: "Science",
    slug: "science",
    label: "Science",
    fullName: "Science & Discovery",
    description: "Explore discoveries and the principles behind our world.",
    topics: "Space · Physics · Discovery",
    href: "/categories/science",
  },
  {
    id: "Education",
    slug: "education",
    label: "Education",
    fullName: "Education & Knowledge",
    description: "Build knowledge, learn skills and think more clearly.",
    topics: "Learning · Tutorials · Research",
    href: "/categories/education",
  },
] as const;

export function findCategory(value?: string): CategoryDefinition | undefined {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  return CATEGORIES.find(
    (category) =>
      category.slug === normalized || category.id.toLowerCase() === normalized
  );
}
