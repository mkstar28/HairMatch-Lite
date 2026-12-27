import { describe, expect, it } from "vitest";
import { HAIRSTYLES } from "@/data/hairstyles";
import {
  filterHairstyles,
  filtersToSearchParams,
  hasActiveFilters,
  parseFiltersFromParams,
} from "@/lib/filter-hairstyles";

describe("Hairstyle Catalog & Filters", () => {
  it("contains at least 20 unique hairstyle entries with real non-SVG images and full details", () => {
    expect(HAIRSTYLES.length).toBeGreaterThanOrEqual(20);
    const ids = new Set(HAIRSTYLES.map((h) => h.id));
    const slugs = new Set(HAIRSTYLES.map((h) => h.slug));
    expect(ids.size).toBe(HAIRSTYLES.length);
    expect(slugs.size).toBe(HAIRSTYLES.length);

    for (const style of HAIRSTYLES) {
      expect(style.imagePath.endsWith(".svg")).toBe(false);
      expect(style.gallery?.front).toBe(style.imagePath);
      expect(style.gallery?.left).toBe(`/images/hairstyles/${style.slug}-left.webp`);
      expect(style.gallery?.right).toBe(`/images/hairstyles/${style.slug}-right.webp`);
      expect(style.gallery?.back).toBe(`/images/hairstyles/${style.slug}-back.webp`);
      expect(style.suitableFaceShapes.length).toBeGreaterThan(0);
      expect(style.suitableHairTypes.length).toBeGreaterThan(0);
      expect(style.barberInstructions.length).toBeGreaterThan(10);
      expect(style.stylingSteps.length).toBeGreaterThan(0);
    }
  });

  it("filters by search query across names and keywords", () => {
    const cropResults = filterHairstyles(HAIRSTYLES, { query: "crop" });
    expect(cropResults.length).toBeGreaterThanOrEqual(2);
    expect(cropResults.some((h) => h.slug === "textured-crop")).toBe(true);
    expect(cropResults.some((h) => h.slug === "french-crop")).toBe(true);
  });

  it("combines face shape, hair type, and maintenance filters accurately", () => {
    const results = filterHairstyles(HAIRSTYLES, {
      faceShape: "round",
      hairType: "curly",
      maintenance: "low",
    });
    expect(results.length).toBeGreaterThan(0);
    for (const style of results) {
      expect(style.suitableFaceShapes).toContain("round");
      expect(style.suitableHairTypes).toContain("curly");
      expect(style.maintenanceLevel).toBe("low");
    }
  });

  it("returns empty array when no hairstyle matches", () => {
    const results = filterHairstyles(HAIRSTYLES, {
      query: "nonexistent-xyz-cut",
    });
    expect(results).toEqual([]);
  });

  it("round-trips filters safely through URL search params", () => {
    const original = {
      query: "fade",
      faceShape: "oval" as const,
      hairType: "wavy" as const,
      hairLength: "short" as const,
      maintenance: "medium" as const,
      category: "modern" as const,
    };
    const params = filtersToSearchParams(original);
    const parsed = parseFiltersFromParams(params);
    expect(parsed).toEqual(original);
    expect(hasActiveFilters(parsed)).toBe(true);

    const invalid = parseFiltersFromParams(
      new URLSearchParams("faceShape=triangle&hairType=plastic")
    );
    expect(invalid.faceShape).toBe("");
    expect(invalid.hairType).toBe("");
    expect(hasActiveFilters(invalid)).toBe(false);
  });
});
