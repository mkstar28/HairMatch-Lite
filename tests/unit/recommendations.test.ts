import { describe, expect, it } from "vitest";
import { HAIRSTYLES } from "@/data/hairstyles";
import {
  DEFAULT_SCORING_WEIGHTS,
  generateRecommendations,
  MAX_RECOMMENDATIONS,
} from "@/features/recommendations/engine";
import type { QuizAnswers } from "@/types/hairstyle";

describe("Recommendation Engine", () => {
  it("uses default weights summing to 100", () => {
    const total =
      DEFAULT_SCORING_WEIGHTS.faceShape +
      DEFAULT_SCORING_WEIGHTS.hairType +
      DEFAULT_SCORING_WEIGHTS.hairLength +
      DEFAULT_SCORING_WEIGHTS.maintenance +
      DEFAULT_SCORING_WEIGHTS.style;
    expect(total).toBe(100);
  });

  it("returns up to 5 sorted recommendations with transparent score breakdowns", () => {
    const answers: QuizAnswers = {
      faceShape: "oval",
      hairType: "straight",
      currentHairLength: "short",
      maintenancePreference: "low",
      preferredStyle: "modern",
    };

    const result = generateRecommendations(HAIRSTYLES, answers);
    expect(result.totalEvaluated).toBe(HAIRSTYLES.length);
    expect(result.hasStrongMatches).toBe(true);
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.recommendations.length).toBeLessThanOrEqual(MAX_RECOMMENDATIONS);

    for (let i = 1; i < result.recommendations.length; i++) {
      expect(result.recommendations[i - 1].score).toBeGreaterThanOrEqual(
        result.recommendations[i].score
      );
    }

    const top = result.recommendations[0];
    expect(top.score).toBeGreaterThanOrEqual(90);
    expect(top.requiresGrowingOut).toBe(false);
    expect(top.breakdown.faceShape).toBe(30);
    expect(top.breakdown.hairType).toBe(25);
  });

  it("avoids recommending long hairstyles as strong matches for short hair users", () => {
    const answers: QuizAnswers = {
      faceShape: "oval",
      hairType: "wavy",
      currentHairLength: "short",
      maintenancePreference: "medium",
      preferredStyle: "modern",
    };

    const result = generateRecommendations(HAIRSTYLES, answers);
    const hasLongStrong = result.recommendations.some(
      (r) => r.hairstyle.requiredHairLength === "long"
    );
    expect(hasLongStrong).toBe(false);
  });

  it("handles 'unsure' face shape gracefully without failing", () => {
    const answers: QuizAnswers = {
      faceShape: "unsure",
      hairType: "curly",
      currentHairLength: "medium",
      maintenancePreference: "medium",
      preferredStyle: "trendy",
    };

    const result = generateRecommendations(HAIRSTYLES, answers);
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.recommendations[0].explanationKey.faceShape).toBe("unsure");
  });

  it("excludes clearly incompatible hair types (e.g., coily hair for straight-only styles)", () => {
    const answers: QuizAnswers = {
      faceShape: "square",
      hairType: "coily",
      currentHairLength: "medium",
      maintenancePreference: "low",
      preferredStyle: "classic",
    };

    const result = generateRecommendations(HAIRSTYLES, answers);
    const allSuggested = [...result.recommendations, ...result.alternatives];
    const hasIncompatibleSidePart = allSuggested.some(
      (r) => r.hairstyle.slug === "classic-side-part"
    );
    expect(hasIncompatibleSidePart).toBe(false);
  });

  it("supports custom scoring weights and remains deterministic", () => {
    const answers: QuizAnswers = {
      faceShape: "round",
      hairType: "straight",
      currentHairLength: "short",
      maintenancePreference: "low",
      preferredStyle: "professional",
    };

    const run1 = generateRecommendations(HAIRSTYLES, answers);
    const run2 = generateRecommendations(HAIRSTYLES, answers);
    expect(run1.recommendations.map((r) => r.hairstyle.id)).toEqual(
      run2.recommendations.map((r) => r.hairstyle.id)
    );

    const custom = generateRecommendations(HAIRSTYLES, answers, {
      faceShape: 10,
      hairType: 10,
      hairLength: 10,
      maintenance: 60,
      style: 10,
    });
    expect(custom.recommendations[0].hairstyle.maintenanceLevel).toBe("low");
  });

  it("supports skipped optional preferences and bold style category", () => {
    const partial: QuizAnswers = {
      faceShape: "oval",
      hairType: null,
      currentHairLength: null,
      maintenancePreference: null,
      preferredStyle: "bold",
    };

    const result = generateRecommendations(HAIRSTYLES, partial);
    expect(result.recommendations.length).toBeGreaterThanOrEqual(3);
    expect(result.recommendations.length).toBeLessThanOrEqual(6);
  });
});
