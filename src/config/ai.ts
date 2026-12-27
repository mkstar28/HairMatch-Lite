/**
 * Server-side and shared configuration for AI Virtual Try-On,
 * credit limits, budget caps, and future credit packs.
 * Never import server-only secrets into client components.
 */

export interface CreditPackConfig {
  id: "starter" | "popular" | "pro";
  name: string;
  credits: number;
  // Price is intentionally configurable and null until real AI unit costs are finalized.
  priceInr: number | null;
  badge?: string;
}

export const CREDIT_PACKS: CreditPackConfig[] = [
  {
    id: "starter",
    name: "Starter",
    credits: 3,
    priceInr: null,
  },
  {
    id: "popular",
    name: "Popular",
    credits: 10,
    priceInr: null,
    badge: "Most Popular",
  },
  {
    id: "pro",
    name: "Pro",
    credits: 25,
    priceInr: null,
  },
];

export const CONSENT_STATEMENT_EN =
  "I consent to my photo being processed by the AI image provider to generate a virtual hairstyle preview. I understand that the result is AI-generated and may not accurately represent the final haircut.";

export const AI_DISCLAIMER_EN =
  "AI-generated preview. Actual haircut results may vary depending on hair texture, length and the barber's technique.";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

function parsePositiveNumber(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getAiServerConfig() {
  const aiProvider = (process.env.AI_PROVIDER || "cloudflare").toLowerCase();
  const aiApiKey = (process.env.AI_API_KEY || "").trim();
  const aiModel = (process.env.AI_MODEL || "gpt-image-1").trim();

  const cloudflareAccountId = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();
  const cloudflareApiToken = (process.env.CLOUDFLARE_API_TOKEN || "").trim();
  const cloudflareModel = (
    process.env.CLOUDFLARE_MODEL || "@cf/black-forest-labs/flux-2-klein-4b"
  ).trim();

  const isCloudflareConfigured = Boolean(
    cloudflareAccountId && cloudflareApiToken
  );
  const isOpenAiConfigured = Boolean(aiApiKey);

  const isAiConfigured =
    aiProvider === "cloudflare"
      ? isCloudflareConfigured
      : aiProvider === "openai"
        ? isOpenAiConfigured
        : false;

  return {
    aiProvider,
    aiApiKey,
    aiModel,
    cloudflareAccountId,
    cloudflareApiToken,
    cloudflareModel,
    isCloudflareConfigured,
    isOpenAiConfigured,
    isAiConfigured,
    freePreviewLimit: parsePositiveNumber(process.env.FREE_PREVIEW_LIMIT, 1),
    adminDailyPreviewLimit: parsePositiveNumber(
      process.env.ADMIN_DAILY_PREVIEW_LIMIT,
      20
    ),
    dailyGlobalLimit: parsePositiveNumber(
      process.env.DAILY_GLOBAL_GENERATION_LIMIT,
      20
    ),
    monthlyBudgetInr: parsePositiveNumber(process.env.MONTHLY_AI_BUDGET_INR, 500),
    estimatedCostPerGenInr: parsePositiveNumber(
      process.env.ESTIMATED_COST_PER_GENERATION_INR,
      4
    ),
    maxImageSizeMb: parsePositiveNumber(process.env.MAX_IMAGE_SIZE_MB, 5),
    imageRetentionHours: parsePositiveNumber(
      process.env.IMAGE_RETENTION_HOURS,
      24
    ),
    cronSecret: (process.env.CRON_SECRET || "").trim(),
    adminEmails: (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  };
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

/**
 * Returns the UTC ISO timestamp for the next 12:00 AM Asia/Kolkata (IST).
 */
export function getNextIstMidnightIso(now: Date = new Date()): string {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffsetMs);
  const nextMidnightUtcMs =
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate() + 1,
      0,
      0,
      0,
      0
    ) - istOffsetMs;
  return new Date(nextMidnightUtcMs).toISOString();
}
