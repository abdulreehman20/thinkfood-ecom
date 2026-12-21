export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function uniqueSlug(base: string, suffix?: string | number): string {
  const root = slugify(base) || "item";
  if (suffix === undefined || suffix === null || suffix === "") return root;
  return `${root}-${String(suffix)}`;
}
