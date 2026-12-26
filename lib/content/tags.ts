export function slugifyTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function matchesTagSlug(tag: string, targetSlug: string): boolean {
  const normalizedTarget = slugifyTag(targetSlug);
  return Boolean(normalizedTarget) && slugifyTag(tag) === normalizedTarget;
}
