import type { LocalizedText, Locale } from "@/types/hairstyle";

export function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(" ");
}

export function getLocalizedText(text: LocalizedText, locale: Locale): string {
  if (locale === "ta" && text.ta) return text.ta;
  if (locale === "hi" && text.hi) return text.hi;
  return text.en;
}

export function capitalize(value: string): string {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug);
}
