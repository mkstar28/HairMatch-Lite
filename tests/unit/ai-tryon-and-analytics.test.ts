import { describe, expect, it, vi } from "vitest";
import sharp from "sharp";
import { getNextIstMidnightIso } from "@/config/ai";
import { HAIRSTYLES } from "@/data/hairstyles";
import {
  buildReferenceHairstylePrompt,
  REFERENCE_HAIRSTYLE_SPECS,
} from "@/data/hairstyles/reference-specs";
import { generateGeminiHairstyleReference } from "@/features/ai-references/gemini-image";
import {
  calculateAverageCostPerSuccess,
  calculatePercentage,
  checkGenerationEligibility,
} from "@/features/ai-tryon/budget";
import {
  buildHairstyleEditPrompt,
  CloudflareWorkersAiProvider,
  MockAiImageEditProvider,
} from "@/features/ai-tryon/provider";
import { prepareImageForAiEdit } from "@/lib/server-image";
import {
  aggregateAnalyticsReport,
  buildAnalyticsCsv,
  type RawAnalyticsEvent,
  type RawGenerationRecord,
} from "@/features/analytics/aggregation";
import { validateUploadedImageBuffer } from "@/lib/image-validation";

describe("AI Image Validation & Provider", () => {
  it("accepts valid JPEG, PNG, and WebP magic bytes within 5 MB", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

    expect(validateUploadedImageBuffer(jpeg, "image/jpeg", 5).valid).toBe(true);
    expect(validateUploadedImageBuffer(png, "image/png", 5).valid).toBe(true);
    expect(validateUploadedImageBuffer(webp, "image/webp", 5).valid).toBe(true);
  });

  it("rejects oversized files, invalid MIME types, and spoofed headers", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(validateUploadedImageBuffer(jpeg, "image/gif", 5)).toEqual({
      valid: false,
      errorCode: "invalid_type",
    });

    const tooBig = new Uint8Array(6 * 1024 * 1024);
    tooBig[0] = 0xff;
    tooBig[1] = 0xd8;
    tooBig[2] = 0xff;
    expect(validateUploadedImageBuffer(tooBig, "image/jpeg", 5)).toEqual({
      valid: false,
      errorCode: "file_too_large",
    });

    const spoofed = new Uint8Array([0x00, 0x01, 0x02, 0x03, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(validateUploadedImageBuffer(spoofed, "image/jpeg", 5)).toEqual({
      valid: false,
      errorCode: "corrupt_header",
    });
  });

  it("builds hairstyle prompt from catalog and mocks generation without paid API calls", async () => {
    const style = HAIRSTYLES[0];
    const prompt = buildHairstyleEditPrompt(style);
    expect(prompt).toContain(style.name);
    expect(prompt).toContain("Preserve the person's exact facial identity");

    const okProvider = new MockAiImageEditProvider(false);
    const okRes = await okProvider.editHairstyle({
      imageBuffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
      mimeType: "image/jpeg",
      hairstyle: style,
    });
    expect(okRes.success).toBe(true);

    const failProvider = new MockAiImageEditProvider(true);
    const failRes = await failProvider.editHairstyle({
      imageBuffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
      mimeType: "image/jpeg",
      hairstyle: style,
    });
    expect(failRes.success).toBe(false);
    expect(failRes.actualCostInr).toBeGreaterThan(0);
  });
});

describe("Credit, Daily Limit & Monthly Budget Controls", () => {
  const baseEligible = {
    isAuthenticated: true,
    isEmailVerified: true,
    consentAccepted: true,
    generationsDisabled: false,
    userCredits: 1,
    dailyGlobalCount: 0,
    dailyGlobalLimit: 20,
    monthlySpendInr: 0,
    monthlyBudgetInr: 500,
    estimatedCostInr: 4,
  };

  it("blocks unauthenticated, unverified, missing consent, and disabled states", () => {
    expect(
      checkGenerationEligibility({ ...baseEligible, isAuthenticated: false })
    ).toEqual({ allowed: false, reason: "unauthenticated" });

    expect(
      checkGenerationEligibility({ ...baseEligible, isEmailVerified: false })
    ).toEqual({ allowed: false, reason: "email_unverified" });

    expect(
      checkGenerationEligibility({ ...baseEligible, consentAccepted: false })
    ).toEqual({ allowed: false, reason: "missing_consent" });

    expect(
      checkGenerationEligibility({ ...baseEligible, generationsDisabled: true })
    ).toEqual({ allowed: false, reason: "disabled" });
  });

  it("enforces credit exhaustion, daily limit, and monthly budget", () => {
    expect(
      checkGenerationEligibility({ ...baseEligible, userCredits: 0 })
    ).toEqual({ allowed: false, reason: "insufficient_credits" });

    expect(
      checkGenerationEligibility({ ...baseEligible, dailyGlobalCount: 20 })
    ).toEqual({ allowed: false, reason: "daily_limit_reached" });

    expect(
      checkGenerationEligibility({ ...baseEligible, monthlySpendInr: 498 })
    ).toEqual({ allowed: false, reason: "monthly_budget_exhausted" });

    expect(checkGenerationEligibility(baseEligible)).toEqual({ allowed: true });
  });

  it("handles zero denominators cleanly in cost & conversion math", () => {
    expect(calculateAverageCostPerSuccess(12, 0)).toBe(0);
    expect(calculateAverageCostPerSuccess(12, 2)).toBe(6);
    expect(calculatePercentage(0, 0)).toBe(0);
    expect(calculatePercentage(5, 0)).toBe(0);
  });
});

describe("Centralized Analytics Aggregation & CSV Export", () => {
  const fixedNow = new Date("2026-12-23T12:00:00.000Z");

  const sampleEvents: RawAnalyticsEvent[] = [
    // Production visitor v1 views 3 hairstyles -> 1 unique visitor, 3 views
    {
      event_name: "homepage_visited",
      anonymous_visitor_id: "v1",
      session_id: "s1",
      feature_phase: "phase1",
      environment: "production",
      is_demo: false,
      created_at: "2026-12-23T08:00:00.000Z",
    },
    {
      event_name: "hairstyle_viewed",
      anonymous_visitor_id: "v1",
      session_id: "s1",
      hairstyle_id: "hs-textured-crop",
      feature_phase: "phase1",
      environment: "production",
      is_demo: false,
      created_at: "2026-12-23T08:01:00.000Z",
    },
    {
      event_name: "hairstyle_viewed",
      anonymous_visitor_id: "v1",
      session_id: "s1",
      hairstyle_id: "hs-textured-crop",
      feature_phase: "phase1",
      environment: "production",
      is_demo: false,
      created_at: "2026-12-23T08:02:00.000Z",
    },
    // Demo generation must NOT count as real AI usage
    {
      event_name: "ai_generation_succeeded",
      anonymous_visitor_id: "v1",
      session_id: "s1",
      hairstyle_id: "hs-textured-crop",
      feature_phase: "phase2",
      environment: "production",
      is_demo: true,
      created_at: "2026-12-23T08:03:00.000Z",
    },
    // Development / automated test event must be excluded from production reports
    {
      event_name: "homepage_visited",
      anonymous_visitor_id: "dev-bot",
      session_id: "s-dev",
      feature_phase: "phase1",
      environment: "development",
      is_demo: false,
      created_at: "2026-12-23T09:00:00.000Z",
    },
  ];

  const sampleGenerations: RawGenerationRecord[] = [
    {
      id: "g1",
      user_id: "u1",
      hairstyle_id: "hs-textured-crop",
      hairstyle_name: "Textured Crop",
      status: "succeeded",
      estimated_cost_inr: 4,
      actual_cost_inr: 4,
      duration_ms: 1200,
      created_at: "2026-12-23T10:00:00.000Z",
    },
    {
      id: "g2",
      user_id: "u2",
      hairstyle_id: "hs-mid-fade",
      hairstyle_name: "Mid Fade",
      status: "failed",
      estimated_cost_inr: 4,
      actual_cost_inr: 4,
      duration_ms: 900,
      created_at: "2026-12-23T10:05:00.000Z",
    },
  ];

  it("separates unique visitors from total views, excludes demo/dev events, and includes failed costs", () => {
    const report = aggregateAnalyticsReport({
      events: sampleEvents,
      generations: sampleGenerations,
      registeredUsers: 2,
      freeCreditsAllocated: 2,
      monthlyBudgetInr: 500,
      preset: "today",
      now: fixedNow,
    });

    expect(report.overview.uniqueVisitors).toBe(1);
    expect(report.overview.totalHairstyleViews).toBe(2);
    expect(report.phase2.successfulGenerations).toBe(1);
    expect(report.phase2.failedGenerations).toBe(1);
    // Total cost = 4 (success) + 4 (failed) = 8; avg per success = 8 / 1 = 8
    expect(report.phase2.totalActualCostInr).toBe(8);
    expect(report.phase2.averageCostPerSuccessInr).toBe(8);
    expect(report.overview.remainingMonthlyBudgetInr).toBe(492);
  });

  it("handles zero users safely and exports aggregated-only CSV", () => {
    const emptyReport = aggregateAnalyticsReport({
      events: [],
      generations: [],
      registeredUsers: 0,
      freeCreditsAllocated: 0,
      monthlyBudgetInr: 500,
      preset: "7d",
      now: fixedNow,
    });

    expect(emptyReport.phase1.quizCompletionRate).toBe(0);
    expect(emptyReport.phase2.aiAdoptionRate).toBe(0);
    expect(emptyReport.phase2.generationSuccessRate).toBe(0);

    const csv = buildAnalyticsCsv(emptyReport);
    expect(csv).toContain("Date (IST),Unique Visitors,Hairstyle Views");
    expect(csv).not.toContain("@");
  });
});

describe("Gemini Nano Banana Hairstyle Reference Specs & Safety", () => {
  it("defines all 20 requested reference hairstyles mapped to valid catalog IDs", () => {
    expect(REFERENCE_HAIRSTYLE_SPECS.length).toBe(20);
    const catalogIds = new Set(HAIRSTYLES.map((h) => h.id));
    for (const spec of REFERENCE_HAIRSTYLE_SPECS) {
      expect(catalogIds.has(spec.hairstyleId)).toBe(true);
      const prompt = buildReferenceHairstylePrompt(spec);
      expect(prompt).toContain(spec.name);
      expect(prompt).toContain("Zero text, zero watermarks");
    }
  });

  it("never returns mock images or fake success when GEMINI_API_KEY is missing", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const res = await generateGeminiHairstyleReference(
      REFERENCE_HAIRSTYLE_SPECS[0]
    );
    expect(res.ok).toBe(false);
    expect(res.errorCode).toBe("gemini_not_configured");
    expect(res.imageBuffer).toBeUndefined();
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  });
});

describe("Cloudflare Workers AI Image Preprocessing & Adapter", () => {
  it("resizes large images strictly below 512x512 while preserving aspect ratio", async () => {
    const bigImg = await sharp({
      create: {
        width: 1200,
        height: 1600,
        channels: 3,
        background: { r: 80, g: 80, b: 80 },
      },
    })
      .jpeg()
      .toBuffer();

    const prepared = await prepareImageForAiEdit(bigImg);
    expect(prepared.width).toBeLessThan(512);
    expect(prepared.height).toBeLessThan(512);
    expect(prepared.height).toBeGreaterThan(prepared.width);
    expect(prepared.outputWidth % 8).toBe(0);
    expect(prepared.outputHeight % 8).toBe(0);
  });

  it("sends multipart/form-data to Cloudflare and handles success + 429 rate-limit errors", async () => {
    const provider = new CloudflareWorkersAiProvider(
      "acc-123",
      "tok-secret",
      "@cf/black-forest-labs/flux-2-klein-4b",
      1
    );
    const tinyJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]);
    const sampleB64 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2]).toString(
      "base64"
    );

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            result: { image: sampleB64, neurons: 12 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: false,
            errors: [{ code: 429, message: "Daily free neurons exhausted" }],
          }),
          { status: 429, headers: { "Content-Type": "application/json" } }
        )
      );

    const okRes = await provider.editHairstyle({
      imageBuffer: tinyJpeg,
      mimeType: "image/jpeg",
      hairstyle: HAIRSTYLES[0],
      width: 384,
      height: 512,
    });
    expect(okRes.success).toBe(true);
    expect(okRes.neuronUsage).toBe(12);
    expect(okRes.outputMimeType).toBe("image/png");

    const callInit = fetchSpy.mock.calls[0]?.[1];
    expect(callInit?.body).toBeInstanceOf(FormData);

    const rateRes = await provider.editHairstyle({
      imageBuffer: tinyJpeg,
      mimeType: "image/jpeg",
      hairstyle: HAIRSTYLES[0],
    });
    expect(rateRes.success).toBe(false);
    expect(rateRes.errorCode).toBe("provider_rate_limit");
    expect(rateRes.httpStatus).toBe(429);

    fetchSpy.mockRestore();
  });

  it("computes next 12:00 AM Asia/Kolkata (IST) midnight accurately in UTC", () => {
    // 2026-12-26 21:45 IST == 2026-12-26 16:15 UTC -> next midnight IST is 2026-12-26 18:30:00.000Z
    const sample = new Date("2026-12-26T16:15:00.000Z");
    expect(getNextIstMidnightIso(sample)).toBe("2026-12-26T18:30:00.000Z");
  });
});
