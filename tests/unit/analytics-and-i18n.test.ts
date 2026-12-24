import { describe, expect, it } from "vitest";
import { getTranslations } from "@/data/translations";
import {
  isAnalyticsConfigured,
  sanitizeEventParams,
  trackEvent,
} from "@/features/analytics/analytics";
import { getLocalizedText } from "@/lib/utils";

describe("Analytics & Translations", () => {
  it("works safely when GA4 measurement ID is not configured", () => {
    expect(isAnalyticsConfigured()).toBe(false);
    expect(trackEvent("quiz_started", { entry_point: "unit_test" })).toBe(false);
  });

  it("sanitizes analytics parameters to strip objects and cap string lengths", () => {
    const longValue = "a".repeat(120);
    const sanitized = sanitizeEventParams({
      hairstyle_id: "hs-textured-crop",
      result_count: 5,
      has_query: true,
      oversized: longValue,
      nested: { secret: "should-drop" },
    });
    expect(sanitized.hairstyle_id).toBe("hs-textured-crop");
    expect(sanitized.result_count).toBe(5);
    expect(sanitized.has_query).toBe(true);
    expect(String(sanitized.oversized).length).toBe(64);
    expect(sanitized).not.toHaveProperty("nested");
  });

  it("provides Tamil and Hindi translations with English fallback", () => {
    const en = getTranslations("en");
    const ta = getTranslations("ta");
    const hi = getTranslations("hi");

    expect(en.nav.home).toBe("Home");
    expect(ta.nav.home).toBe("முகப்பு");
    expect(hi.nav.home).toBe("होम");

    // Keys missing in TA/HI fall back cleanly to EN
    expect(ta.detail.barberInstructionsTitle).toBe(
      en.detail.barberInstructionsTitle
    );
    expect(hi.detail.barberInstructionsTitle).toBe(
      en.detail.barberInstructionsTitle
    );

    expect(getLocalizedText({ en: "Fallback text" }, "ta")).toBe("Fallback text");
  });
});
