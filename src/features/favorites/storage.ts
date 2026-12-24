import { siteConfig } from "@/config/site";

const FAVORITES_KEY = siteConfig.storageKeys.favorites;
export const FAVORITES_CHANGE_EVENT = "hairmatch:favorites-changed";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

/**
 * Abstract storage interface designed so Phase 2 can swap localStorage
 * for a Supabase-backed customer repository with minimal component changes.
 */
export function readFavoriteIds(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export function writeFavoriteIds(ids: string[]): void {
  if (!isBrowser()) return;
  try {
    const unique = Array.from(new Set(ids));
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(unique));
    window.dispatchEvent(new CustomEvent(FAVORITES_CHANGE_EVENT, { detail: unique }));
  } catch {
    // Ignore storage quota or privacy-mode errors safely.
  }
}

export function toggleFavoriteId(hairstyleId: string): {
  ids: string[];
  added: boolean;
} {
  const current = readFavoriteIds();
  const exists = current.includes(hairstyleId);
  const next = exists
    ? current.filter((id) => id !== hairstyleId)
    : [...current, hairstyleId];
  writeFavoriteIds(next);
  return { ids: next, added: !exists };
}

export function clearFavoriteIds(): void {
  writeFavoriteIds([]);
}
