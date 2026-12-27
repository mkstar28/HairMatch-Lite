import type {
  FaceShape,
  HairLength,
  HairType,
  Hairstyle,
  HairstyleFilters,
  MaintenanceLevel,
  StyleCategory,
} from "@/types/hairstyle";

const VALID_FACE_SHAPES: readonly FaceShape[] = [
  "oval",
  "round",
  "square",
  "oblong",
  "heart",
  "diamond",
];
const VALID_HAIR_TYPES: readonly HairType[] = [
  "straight",
  "wavy",
  "curly",
  "coily",
];
const VALID_LENGTHS: readonly HairLength[] = ["short", "medium", "long"];
const VALID_MAINTENANCE: readonly MaintenanceLevel[] = [
  "low",
  "medium",
  "high",
];
const VALID_CATEGORIES: readonly StyleCategory[] = [
  "classic",
  "modern",
  "trendy",
  "professional",
  "bold",
];

export function filterHairstyles(
  hairstyles: Hairstyle[],
  filters: HairstyleFilters
): Hairstyle[] {
  const normalizedQuery = (filters.query ?? "").trim().toLowerCase();

  return hairstyles.filter((style) => {
    if (normalizedQuery) {
      const searchable = [
        style.name,
        style.description.en,
        ...style.searchKeywords,
        ...style.styleCategories,
      ]
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    if (
      filters.faceShape &&
      !style.suitableFaceShapes.includes(filters.faceShape)
    ) {
      return false;
    }

    if (
      filters.hairType &&
      !style.suitableHairTypes.includes(filters.hairType)
    ) {
      return false;
    }

    if (
      filters.hairLength &&
      style.requiredHairLength !== filters.hairLength
    ) {
      return false;
    }

    if (
      filters.maintenance &&
      style.maintenanceLevel !== filters.maintenance
    ) {
      return false;
    }

    if (
      filters.category &&
      !style.styleCategories.includes(filters.category)
    ) {
      return false;
    }

    return true;
  });
}

export function parseFiltersFromParams(
  params: URLSearchParams | Record<string, string | string[] | undefined>
): HairstyleFilters {
  const getParam = (key: string): string => {
    if (params instanceof URLSearchParams) {
      return params.get(key) ?? "";
    }
    const raw = params[key];
    return Array.isArray(raw) ? raw[0] ?? "" : raw ?? "";
  };

  const faceShape = getParam("faceShape");
  const hairType = getParam("hairType");
  const hairLength = getParam("hairLength");
  const maintenance = getParam("maintenance");
  const category = getParam("category");
  const query = getParam("q");

  return {
    query,
    faceShape: VALID_FACE_SHAPES.includes(faceShape as FaceShape)
      ? (faceShape as FaceShape)
      : "",
    hairType: VALID_HAIR_TYPES.includes(hairType as HairType)
      ? (hairType as HairType)
      : "",
    hairLength: VALID_LENGTHS.includes(hairLength as HairLength)
      ? (hairLength as HairLength)
      : "",
    maintenance: VALID_MAINTENANCE.includes(maintenance as MaintenanceLevel)
      ? (maintenance as MaintenanceLevel)
      : "",
    category: VALID_CATEGORIES.includes(category as StyleCategory)
      ? (category as StyleCategory)
      : "",
  };
}

export function filtersToSearchParams(filters: HairstyleFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query && filters.query.trim()) {
    params.set("q", filters.query.trim());
  }
  if (filters.faceShape) params.set("faceShape", filters.faceShape);
  if (filters.hairType) params.set("hairType", filters.hairType);
  if (filters.hairLength) params.set("hairLength", filters.hairLength);
  if (filters.maintenance) params.set("maintenance", filters.maintenance);
  if (filters.category) params.set("category", filters.category);
  return params;
}

export function hasActiveFilters(filters: HairstyleFilters): boolean {
  return Boolean(
    (filters.query && filters.query.trim()) ||
      filters.faceShape ||
      filters.hairType ||
      filters.hairLength ||
      filters.maintenance ||
      filters.category
  );
}
