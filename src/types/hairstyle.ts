export type FaceShape =
  | "oval"
  | "round"
  | "square"
  | "oblong"
  | "heart"
  | "diamond";

export type QuizFaceShape = FaceShape | "unsure";

export type HairType = "straight" | "wavy" | "curly" | "coily";

export type HairLength = "short" | "medium" | "long";

export type MaintenanceLevel = "low" | "medium" | "high";

export type StyleCategory =
  | "classic"
  | "modern"
  | "trendy"
  | "professional"
  | "bold";

export type Locale = "en" | "ta" | "hi";

export interface LocalizedText {
  en: string;
  ta?: string;
  hi?: string;
}

export interface HairstyleGallery {
  front: string;
  left?: string;
  right?: string;
  back?: string;
  /** Optional 8–16 consistent frames for horizontal-drag 360° viewing */
  rotationFrames?: string[];
}

export interface Hairstyle {
  id: string;
  slug: string;
  name: string;
  description: LocalizedText;
  imagePath: string;
  imageAlt: string;
  gallery?: HairstyleGallery;
  imageSource: {
    provider: string;
    license: string;
    notes: string;
  };
  suitableFaceShapes: FaceShape[];
  suitableHairTypes: HairType[];
  requiredHairLength: HairLength;
  maintenanceLevel: MaintenanceLevel;
  dailyStylingTime: string;
  recommendedProducts: string[];
  barberInstructions: string;
  stylingSteps: string[];
  styleCategories: StyleCategory[];
  searchKeywords: string[];
  relatedHairstyleIds: string[];
  isPopular?: boolean;
  isEditorsPick?: boolean;
}

export interface QuizAnswers {
  faceShape: QuizFaceShape | null;
  hairType: HairType | null;
  currentHairLength: HairLength | null;
  maintenancePreference: MaintenanceLevel | null;
  preferredStyle: StyleCategory | null;
}

export interface ScoringWeights {
  faceShape: number;
  hairType: number;
  hairLength: number;
  maintenance: number;
  style: number;
}

export interface RecommendationScoreBreakdown {
  faceShape: number;
  hairType: number;
  hairLength: number;
  maintenance: number;
  style: number;
}

export interface HairstyleRecommendation {
  hairstyle: Hairstyle;
  score: number;
  breakdown: RecommendationScoreBreakdown;
  requiresGrowingOut: boolean;
  isStrongMatch: boolean;
  matchedFactors: Array<"faceShape" | "hairType" | "hairLength" | "maintenance" | "style">;
  explanationKey: {
    faceShape: FaceShape | "unsure" | "neutral";
    hairType: HairType | "neutral";
    lengthStatus: "ready" | "grow" | "longer";
    maintenance: MaintenanceLevel | "neutral";
    styleMatch: boolean;
  };
}

export interface RecommendationResult {
  recommendations: HairstyleRecommendation[];
  alternatives: HairstyleRecommendation[];
  hasStrongMatches: boolean;
  totalEvaluated: number;
}

export interface HairstyleFilters {
  query?: string;
  faceShape?: FaceShape | "";
  hairType?: HairType | "";
  hairLength?: HairLength | "";
  maintenance?: MaintenanceLevel | "";
  category?: StyleCategory | "";
}

export interface GroomingArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category:
    | "face-shape"
    | "barber-tips"
    | "styling"
    | "maintenance"
    | "products";
  readTime: string;
  highlights: string[];
  content: string[];
}

export type AnalyticsEventName =
  | "hairstyle_viewed"
  | "hairstyle_page_view"
  | "hairstyle_selected"
  | "catalog_search"
  | "catalog_filter_used"
  | "quiz_started"
  | "quiz_completed"
  | "favorite_added"
  | "favorite_removed"
  | "language_selected"
  | "booking_interest"
  | "ai_preview_interest"
  | "ai_preview_started"
  | "ai_preview_completed";

export type AnalyticsConsentState = "granted" | "denied" | "unset";
