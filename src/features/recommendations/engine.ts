import type {
  FaceShape,
  HairLength,
  HairType,
  Hairstyle,
  HairstyleRecommendation,
  MaintenanceLevel,
  QuizAnswers,
  RecommendationResult,
  ScoringWeights,
} from "@/types/hairstyle";

/**
 * Default configurable weights for the rule-based style-matching engine.
 * Total equals 100 points.
 */
export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  faceShape: 30,
  hairType: 25,
  hairLength: 20,
  maintenance: 15,
  style: 10,
};

const LENGTH_ORDER: Record<HairLength, number> = {
  short: 1,
  medium: 2,
  long: 3,
};

const MAINTENANCE_ORDER: Record<MaintenanceLevel, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

/**
 * Soft adjacency map so closely related hair textures receive partial credit
 * rather than being scored as completely incompatible.
 */
const RELATED_HAIR_TYPES: Record<HairType, HairType[]> = {
  straight: ["wavy"],
  wavy: ["straight", "curly"],
  curly: ["wavy", "coily"],
  coily: ["curly"],
};

/**
 * Minimum score required for a hairstyle to be classified as a strong match.
 */
export const STRONG_MATCH_THRESHOLD = 65;

/**
 * Minimum score to appear in fallback alternative recommendations.
 */
export const ALTERNATIVE_THRESHOLD = 45;

/**
 * Maximum number of primary recommendations returned.
 */
export const MAX_RECOMMENDATIONS = 6;

function scoreFaceShape(
  hairstyle: Hairstyle,
  faceShape: QuizAnswers["faceShape"],
  maxPoints: number
): { points: number; matched: boolean; faceKey: FaceShape | "unsure" | "neutral" } {
  if (!faceShape || faceShape === "unsure") {
    // Neutral partial credit when the user hasn't determined their face shape.
    // Oval-friendly versatile cuts receive a small stability bonus.
    const isVersatile = hairstyle.suitableFaceShapes.length >= 4;
    return {
      points: Math.round(maxPoints * (isVersatile ? 0.8 : 0.65)),
      matched: false,
      faceKey: "unsure",
    };
  }

  if (hairstyle.suitableFaceShapes.includes(faceShape)) {
    return { points: maxPoints, matched: true, faceKey: faceShape };
  }

  // Styles suited for oval faces often adapt with minor barber tweaks.
  if (
    hairstyle.suitableFaceShapes.length >= 4 &&
    hairstyle.suitableFaceShapes.includes("oval")
  ) {
    return {
      points: Math.round(maxPoints * 0.4),
      matched: false,
      faceKey: "neutral",
    };
  }

  return { points: 0, matched: false, faceKey: "neutral" };
}

function scoreHairType(
  hairstyle: Hairstyle,
  hairType: QuizAnswers["hairType"],
  maxPoints: number
): { points: number; matched: boolean; hairKey: HairType | "neutral" } {
  if (!hairType) {
    // Skipped optional preference: award neutral baseline credit
    return { points: Math.round(maxPoints * 0.7), matched: false, hairKey: "neutral" };
  }

  if (hairstyle.suitableHairTypes.includes(hairType)) {
    return { points: maxPoints, matched: true, hairKey: hairType };
  }

  const adjacent = RELATED_HAIR_TYPES[hairType];
  const hasAdjacent = hairstyle.suitableHairTypes.some((type) =>
    adjacent.includes(type)
  );
  if (hasAdjacent) {
    return {
      points: Math.round(maxPoints * 0.4),
      matched: false,
      hairKey: "neutral",
    };
  }

  return { points: 0, matched: false, hairKey: "neutral" };
}

function scoreHairLength(
  hairstyle: Hairstyle,
  currentLength: QuizAnswers["currentHairLength"],
  maxPoints: number
): {
  points: number;
  matched: boolean;
  requiresGrowingOut: boolean;
  lengthStatus: "ready" | "grow" | "longer";
} {
  if (!currentLength) {
    return {
      points: Math.round(maxPoints * 0.75),
      matched: false,
      requiresGrowingOut: false,
      lengthStatus: "ready",
    };
  }

  const currentRank = LENGTH_ORDER[currentLength];
  const requiredRank = LENGTH_ORDER[hairstyle.requiredHairLength];
  const diff = currentRank - requiredRank;

  if (diff === 0) {
    return {
      points: maxPoints,
      matched: true,
      requiresGrowingOut: false,
      lengthStatus: "ready",
    };
  }

  // User has longer hair than required — barber can easily trim down to this style.
  if (diff > 0) {
    return {
      points: Math.round(maxPoints * (diff === 1 ? 0.85 : 0.7)),
      matched: true,
      requiresGrowingOut: false,
      lengthStatus: "longer",
    };
  }

  // User needs to grow hair longer.
  return {
    points: Math.round(maxPoints * (diff === -1 ? 0.4 : 0.1)),
    matched: false,
    requiresGrowingOut: true,
    lengthStatus: "grow",
  };
}

function scoreMaintenance(
  hairstyle: Hairstyle,
  preference: QuizAnswers["maintenancePreference"],
  maxPoints: number
): {
  points: number;
  matched: boolean;
  maintenanceKey: MaintenanceLevel | "neutral";
} {
  if (!preference) {
    return {
      points: Math.round(maxPoints * 0.7),
      matched: false,
      maintenanceKey: hairstyle.maintenanceLevel,
    };
  }

  const prefRank = MAINTENANCE_ORDER[preference];
  const styleRank = MAINTENANCE_ORDER[hairstyle.maintenanceLevel];
  const diff = Math.abs(prefRank - styleRank);

  if (diff === 0) {
    return {
      points: maxPoints,
      matched: true,
      maintenanceKey: hairstyle.maintenanceLevel,
    };
  }

  // Prefer lower maintenance over higher maintenance when preference differs by 1 step.
  if (styleRank < prefRank) {
    return {
      points: Math.round(maxPoints * 0.7),
      matched: false,
      maintenanceKey: hairstyle.maintenanceLevel,
    };
  }

  if (diff === 1) {
    return {
      points: Math.round(maxPoints * 0.4),
      matched: false,
      maintenanceKey: "neutral",
    };
  }

  return { points: 0, matched: false, maintenanceKey: "neutral" };
}

function scoreStyleCategory(
  hairstyle: Hairstyle,
  preferredStyle: QuizAnswers["preferredStyle"],
  maxPoints: number
): { points: number; matched: boolean } {
  if (!preferredStyle) {
    return { points: Math.round(maxPoints * 0.6), matched: false };
  }

  if (hairstyle.styleCategories.includes(preferredStyle)) {
    return { points: maxPoints, matched: true };
  }

  // Related aesthetic pairings (classic/professional, modern/trendy, bold/trendy).
  const isAdjacent =
    (preferredStyle === "classic" &&
      hairstyle.styleCategories.includes("professional")) ||
    (preferredStyle === "professional" &&
      hairstyle.styleCategories.includes("classic")) ||
    (preferredStyle === "modern" &&
      hairstyle.styleCategories.includes("trendy")) ||
    (preferredStyle === "trendy" &&
      (hairstyle.styleCategories.includes("modern") ||
        hairstyle.styleCategories.includes("bold"))) ||
    (preferredStyle === "bold" &&
      (hairstyle.styleCategories.includes("trendy") ||
        hairstyle.styleCategories.includes("modern")));

  return {
    points: isAdjacent ? Math.round(maxPoints * 0.5) : 0,
    matched: false,
  };
}

/**
 * Checks whether a hairstyle is clearly incompatible with the user's selections.
 * Used to avoid suggesting poor fits even if other minor points add up.
 */
function isClearlyIncompatible(
  hairstyle: Hairstyle,
  answers: QuizAnswers
): boolean {
  if (
    answers.hairType &&
    !hairstyle.suitableHairTypes.includes(answers.hairType) &&
    !hairstyle.suitableHairTypes.some((type) =>
      RELATED_HAIR_TYPES[answers.hairType!].includes(type)
    )
  ) {
    return true;
  }

  if (
    answers.currentHairLength === "short" &&
    hairstyle.requiredHairLength === "long"
  ) {
    return true;
  }

  return false;
}

/**
 * Evaluates all hairstyles against quiz answers using transparent rule-based scoring.
 * Never mutates input arrays and applies deterministic tie-breaking:
 *   1. Higher total style-matching score
 *   2. Higher face-shape score
 *   3. Higher hair-type score
 *   4. Styles ready at current hair length before grow-out styles
 *   5. Alphabetical by hairstyle name
 */
export function generateRecommendations(
  hairstyles: Hairstyle[],
  answers: QuizAnswers,
  weights: ScoringWeights = DEFAULT_SCORING_WEIGHTS
): RecommendationResult {
  const evaluated: HairstyleRecommendation[] = hairstyles.map((hairstyle) => {
    const face = scoreFaceShape(hairstyle, answers.faceShape, weights.faceShape);
    const hair = scoreHairType(hairstyle, answers.hairType, weights.hairType);
    const length = scoreHairLength(
      hairstyle,
      answers.currentHairLength,
      weights.hairLength
    );
    const maintenance = scoreMaintenance(
      hairstyle,
      answers.maintenancePreference,
      weights.maintenance
    );
    const style = scoreStyleCategory(
      hairstyle,
      answers.preferredStyle,
      weights.style
    );

    const rawScore =
      face.points +
      hair.points +
      length.points +
      maintenance.points +
      style.points;

    const maxPossible =
      weights.faceShape +
      weights.hairType +
      weights.hairLength +
      weights.maintenance +
      weights.style;

    const score =
      maxPossible > 0
        ? Math.min(100, Math.round((rawScore / maxPossible) * 100))
        : 0;

    const matchedFactors: HairstyleRecommendation["matchedFactors"] = [];
    if (face.matched) matchedFactors.push("faceShape");
    if (hair.matched) matchedFactors.push("hairType");
    if (length.matched) matchedFactors.push("hairLength");
    if (maintenance.matched) matchedFactors.push("maintenance");
    if (style.matched) matchedFactors.push("style");

    const incompatible = isClearlyIncompatible(hairstyle, answers);

    return {
      hairstyle,
      score,
      breakdown: {
        faceShape: face.points,
        hairType: hair.points,
        hairLength: length.points,
        maintenance: maintenance.points,
        style: style.points,
      },
      requiresGrowingOut: length.requiresGrowingOut,
      isStrongMatch: !incompatible && score >= STRONG_MATCH_THRESHOLD,
      matchedFactors,
      explanationKey: {
        faceShape: face.faceKey,
        hairType: hair.hairKey,
        lengthStatus: length.lengthStatus,
        maintenance: maintenance.maintenanceKey,
        styleMatch: style.matched,
      },
    };
  });

  const sorted = [...evaluated].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.breakdown.faceShape !== a.breakdown.faceShape) {
      return b.breakdown.faceShape - a.breakdown.faceShape;
    }
    if (b.breakdown.hairType !== a.breakdown.hairType) {
      return b.breakdown.hairType - a.breakdown.hairType;
    }
    if (a.requiresGrowingOut !== b.requiresGrowingOut) {
      return a.requiresGrowingOut ? 1 : -1;
    }
    return a.hairstyle.name.localeCompare(b.hairstyle.name);
  });

  const compatibleStrong = sorted.filter((item) => item.isStrongMatch);
  const recommendations = compatibleStrong.slice(0, MAX_RECOMMENDATIONS);

  const selectedIds = new Set(recommendations.map((item) => item.hairstyle.id));

  const alternatives = sorted
    .filter(
      (item) =>
        !selectedIds.has(item.hairstyle.id) &&
        !isClearlyIncompatible(item.hairstyle, answers) &&
        item.score >= ALTERNATIVE_THRESHOLD
    )
    .slice(0, recommendations.length === 0 ? 4 : 3);

  return {
    recommendations,
    alternatives,
    hasStrongMatches: recommendations.length > 0,
    totalEvaluated: hairstyles.length,
  };
}
