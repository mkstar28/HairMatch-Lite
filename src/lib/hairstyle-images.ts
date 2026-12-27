import { isSupabaseAdminConfigured } from "@/config/ai";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { Hairstyle } from "@/types/hairstyle";

export interface SourcedHairstyleImage {
  imageUrl: string;
  sourceName: string;
  photographerName?: string;
  photographerUrl?: string;
  sourceUrl?: string;
  license: string;
  isFallback: boolean;
}

/**
 * Specific search queries tailored for men's haircut reference photography.
 */
export const HAIRSTYLE_IMAGE_QUERIES: Record<string, string> = {
  "textured-crop": "Textured French Crop haircut for men",
  "french-crop": "French Crop haircut for men",
  "crew-cut": "Crew Cut for men",
  "buzz-cut": "Buzz Cut for men",
  "low-fade": "Low Fade haircut for men",
  "mid-fade": "Mid Fade with Quiff",
  "high-fade": "High skin fade haircut for men",
  "taper-fade": "Taper fade haircut for men",
  "classic-side-part": "Classic side part haircut for men",
  "slick-back": "Slick Back hairstyle for men",
  "pompadour": "Classic Pompadour haircut",
  "quiff": "Quiff hairstyle for men",
  "undercut": "Undercut hairstyle for men",
  "curly-fringe": "Curly Taper Fade",
  "ivy-league": "Ivy League short haircut for men",
  "caesar-cut": "Caesar cut short haircut for men",
  "bro-flow": "Medium long bro flow hairstyle for men",
  "two-block": "Two block layered haircut for men",
  "spiky-hair": "Short spiky haircut for men",
  "modern-mullet": "Modern Mullet haircut",
};

declare global {
  var __hairmatchImageCache: Map<string, SourcedHairstyleImage> | undefined;
}

function getCache(): Map<string, SourcedHairstyleImage> {
  if (!globalThis.__hairmatchImageCache) {
    globalThis.__hairmatchImageCache = new Map();
  }
  return globalThis.__hairmatchImageCache;
}

export function invalidateHairstyleImageCache(slug?: string): void {
  const cache = getCache();
  if (slug) {
    cache.delete(slug);
  } else {
    cache.clear();
  }
}

async function searchPexels(
  query: string,
  apiKey: string
): Promise<SourcedHairstyleImage | null> {
  try {
    const url = new URL("https://api.pexels.com/v1/search");
    url.searchParams.set("query", query);
    url.searchParams.set("per_page", "3");
    url.searchParams.set("orientation", "portrait");

    const res = await fetch(url.toString(), {
      headers: { Authorization: apiKey },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      photos?: Array<{
        url: string;
        photographer: string;
        photographer_url: string;
        src: { large?: string; portrait?: string; medium?: string };
      }>;
    };

    const photo = data.photos?.[0];
    const imageUrl = photo?.src?.portrait || photo?.src?.large || photo?.src?.medium;
    if (!photo || !imageUrl) return null;

    return {
      imageUrl,
      sourceName: "Pexels",
      photographerName: photo.photographer,
      photographerUrl: photo.photographer_url,
      sourceUrl: photo.url,
      license: "Pexels License",
      isFallback: false,
    };
  } catch {
    return null;
  }
}

async function searchUnsplash(
  query: string,
  accessKey: string
): Promise<SourcedHairstyleImage | null> {
  try {
    const url = new URL("https://api.unsplash.com/search/photos");
    url.searchParams.set("query", query);
    url.searchParams.set("per_page", "3");
    url.searchParams.set("orientation", "portrait");

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Client-ID ${accessKey}` },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      results?: Array<{
        links?: { html?: string };
        user?: { name?: string; links?: { html?: string } };
        urls?: { regular?: string; small?: string };
      }>;
    };

    const photo = data.results?.[0];
    const imageUrl = photo?.urls?.regular || photo?.urls?.small;
    if (!photo || !imageUrl) return null;

    return {
      imageUrl,
      sourceName: "Unsplash",
      photographerName: photo.user?.name,
      photographerUrl: photo.user?.links?.html,
      sourceUrl: photo.links?.html,
      license: "Unsplash License",
      isFallback: false,
    };
  } catch {
    return null;
  }
}

/**
 * Resolves a licensed hairstyle image on the server side with caching.
 * - Prefers local original editorial JPGs when already present.
 * - For placeholder entries, checks Pexels API -> Unsplash API -> local fallback.
 * - Never scrapes Google Images or exposes API keys to the browser.
 */
export async function resolveHairstyleImage(
  hairstyle: Hairstyle
): Promise<SourcedHairstyleImage> {
  const cache = getCache();
  const cached = cache.get(hairstyle.slug);
  if (cached) return cached;

  // 1. Check Supabase `hairstyle_references` table (Nano Banana generated images)
  if (isSupabaseAdminConfigured()) {
    try {
      const adminClient = createSupabaseAdminClient();
      if (adminClient) {
        const { data: refRow } = await adminClient
          .from("hairstyle_references")
          .select("image_url, model_used, status")
          .eq("slug", hairstyle.slug)
          .eq("status", "succeeded")
          .maybeSingle();

        if (refRow?.image_url) {
          const sbResult: SourcedHairstyleImage = {
            imageUrl: refRow.image_url,
            sourceName: `Google Gemini (${refRow.model_used})`,
            license: "Generated reference image stored in Supabase",
            isFallback: false,
          };
          cache.set(hairstyle.slug, sbResult);
          return sbResult;
        }
      }
    } catch {
      // Fall through gracefully if migration hasn't been run yet
    }
  }

  if (!hairstyle.imagePath.endsWith(".svg")) {
    return {
      imageUrl: hairstyle.imagePath,
      sourceName: hairstyle.imageSource.provider,
      license: hairstyle.imageSource.license,
      isFallback: false,
    };
  }

  const query =
    HAIRSTYLE_IMAGE_QUERIES[hairstyle.slug] ||
    `${hairstyle.name} haircut for men`;

  const pexelsKey = (process.env.PEXELS_API_KEY || "").trim();
  const unsplashKey = (process.env.UNSPLASH_ACCESS_KEY || "").trim();

  if (pexelsKey) {
    const pexelsResult = await searchPexels(query, pexelsKey);
    if (pexelsResult) {
      cache.set(hairstyle.slug, pexelsResult);
      return pexelsResult;
    }
  }

  if (unsplashKey) {
    const unsplashResult = await searchUnsplash(query, unsplashKey);
    if (unsplashResult) {
      cache.set(hairstyle.slug, unsplashResult);
      return unsplashResult;
    }
  }

  const fallback: SourcedHairstyleImage = {
    imageUrl: hairstyle.imagePath,
    sourceName: hairstyle.imageSource.provider,
    license: hairstyle.imageSource.license,
    isFallback: true,
  };
  cache.set(hairstyle.slug, fallback);
  return fallback;
}
