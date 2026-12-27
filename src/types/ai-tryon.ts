export type AiGenerationStatus =
  | "pending"
  | "processing"
  | "succeeded"
  | "failed"
  | "blocked";

export interface VirtualTryOnResult {
  requestId: string;
  isDemo: boolean;
  reusedCache: boolean;
  hairstyleId: string;
  hairstyleName: string;
  originalUrl: string;
  previewUrl: string;
  expiresAt: string;
  remainingCredits: number;
  dailyFreeCredits?: number;
  paidCredits?: number;
  providerName: string;
  note?: string;
}

export interface UserAiStatus {
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  isAdmin: boolean;
  userEmail: string | null;
  creditsBalance: number;
  dailyFreeCredits: number;
  dailyFreeLimit: number;
  paidCredits: number;
  nextResetAt: string;
  freeCreditsAllocated: number;
  supabaseConfigured: boolean;
  aiConfigured: boolean;
  aiProviderName: string;
  generationsDisabled: boolean;
}

export interface AdminAiUsageSummary {
  totalUsers: number;
  totalFreePreviewsGenerated: number;
  successfulGenerations: number;
  failedGenerations: number;
  dailyUsageCount: number;
  dailyLimit: number;
  monthlyUsageCount: number;
  estimatedMonthlyCostInr: number;
  actualMonthlyCostInr: number;
  monthlyBudgetInr: number;
  remainingMonthlyBudgetInr: number;
  averageCostPerSuccessInr: number;
  generationsDisabled: boolean;
  mostRequestedHairstyles: Array<{
    hairstyleId: string;
    hairstyleName: string;
    count: number;
  }>;
}

export type AnalyticsDatePreset =
  | "today"
  | "7d"
  | "30d"
  | "month"
  | "custom";

export type AnalyticsFeaturePhase = "phase1" | "phase2";

export type CentralizedAnalyticsEventName =
  // Phase 1
  | "page_viewed"
  | "homepage_visited"
  | "catalog_opened"
  | "hairstyle_viewed"
  | "catalog_filter_used"
  | "catalog_search"
  | "quiz_started"
  | "quiz_completed"
  | "recommended_hairstyle_clicked"
  | "favorite_added"
  | "favorite_removed"
  | "grooming_guide_viewed"
  | "language_selected"
  | "try_on_button_clicked"
  | "returning_visitor_detected"
  | "booking_interest"
  | "ai_preview_interest"
  // Phase 2
  | "try_on_page_opened"
  | "try_on_hairstyle_selected"
  | "selfie_upload_completed"
  | "consent_accepted"
  | "ai_generation_requested"
  | "ai_generation_started"
  | "ai_generation_succeeded"
  | "ai_generation_failed"
  | "ai_generation_blocked_credits"
  | "ai_generation_blocked_daily_limit"
  | "ai_generation_blocked_budget"
  | "preview_viewed"
  | "preview_downloaded"
  | "images_deleted"
  | "free_credit_consumed"
  | "credit_pack_viewed";

export interface AnalyticsDashboardReport {
  timezone: "Asia/Kolkata";
  dateRange: {
    startIso: string;
    endIso: string;
    preset: AnalyticsDatePreset;
  };
  overview: {
    totalVisitors: number;
    uniqueVisitors: number;
    registeredUsers: number;
    returningVisitors: number;
    totalHairstyleViews: number;
    quizCompletions: number;
    uniqueAiTryOnUsers: number;
    successfulAiGenerations: number;
    totalAiOperatingCostInr: number;
    remainingMonthlyBudgetInr: number;
    monthlyBudgetInr: number;
  };
  phase1: {
    dailyVisitors: number;
    weeklyVisitors: number;
    monthlyVisitors: number;
    mostViewedHairstyles: Array<{ id: string; name: string; count: number }>;
    mostFavoritedHairstyles: Array<{ id: string; name: string; count: number }>;
    mostUsedFilters: Array<{ filter: string; count: number }>;
    quizCompletionRate: number;
    mostPopularLanguage: string;
    languageBreakdown: Array<{ locale: string; count: number }>;
    mostViewedGuides: Array<{ slug: string; count: number }>;
    tryOnButtonClicks: number;
  };
  phase2: {
    uniqueTryOnOpeners: number;
    uniqueSuccessfulAiUsers: number;
    totalGenerationRequests: number;
    successfulGenerations: number;
    failedGenerations: number;
    generationSuccessRate: number;
    freeCreditsAllocated: number;
    freeCreditsConsumed: number;
    mostRequestedAiHairstyles: Array<{ id: string; name: string; count: number }>;
    averageGenerationTimeMs: number;
    averageCostPerSuccessInr: number;
    totalEstimatedCostInr: number;
    totalActualCostInr: number;
    previewDownloaders: number;
    aiDownloadRate: number;
    aiAdoptionRate: number;
    creditLimitReachedUsers: number;
    directTryOnVisitors: number;
  };
  funnel: Array<{
    stage: string;
    uniqueUsers: number;
    conversionFromPreviousPct: number;
    conversionFromStartPct: number;
  }>;
  charts: {
    dailyVisitors: Array<{ date: string; visitors: number; uniqueAiUsers: number }>;
    dailyAiExpenditure: Array<{ date: string; costInr: number }>;
    successVsFailed: { succeeded: number; failed: number };
  };
  dailyExportRows: Array<{
    date: string;
    uniqueVisitors: number;
    hairstyleViews: number;
    quizCompletions: number;
    uniqueAiUsers: number;
    successfulGenerations: number;
    failedGenerations: number;
    aiCostInr: number;
    conversionRatePct: number;
  }>;
}
