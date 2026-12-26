import type { FieldHook } from "payload";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export const formatSlug =
  (fallbackField: string): FieldHook =>
  ({ value, originalDoc, data }) => {
    if (typeof value === "string" && value.trim().length > 0) {
      return slugify(value);
    }
    const fallbackData = data?.[fallbackField] ?? originalDoc?.[fallbackField];
    if (typeof fallbackData === "string" && fallbackData.trim().length > 0) {
      return slugify(fallbackData);
    }
    return value;
  };
