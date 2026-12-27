import { siteConfig } from "@/config/site";
import { trackCentralizedEvent } from "@/features/analytics/centralized";
import type {
  AnalyticsConsentState,
  AnalyticsEventName,
} from "@/types/hairstyle";

const CONSENT_KEY = siteConfig.storageKeys.analyticsConsent;
export const CONSENT_CHANGE_EVENT = "hairmatch:consent-changed";

/**
 * Allowed non-sensitive parameter definitions per event.
 * No names, emails, phone numbers, photos, or free-text search queries are allowed.
 */
export interface AnalyticsEventParamsMap {
  hairstyle_viewed: { hairstyle_id: string; maintenance_level?: string };
  hairstyle_page_view: { hairstyle_id: string; maintenance_level?: string };
  hairstyle_selected: { hairstyle_id: string; source: string };
  catalog_search: { result_count: number; has_query: boolean };
  catalog_filter_used: { filter_type: string; filter_value: string };
  quiz_started: { entry_point: string };
  quiz_completed: {
    face_shape: string;
    hair_type: string;
    hair_length: string;
    maintenance: string;
    style_preference: string;
    result_count: number;
  };
  favorite_added: { hairstyle_id: string };
  favorite_removed: { hairstyle_id: string };
  language_selected: { locale: string };
  booking_interest: { source: string };
  ai_preview_interest: { source: string };
  ai_preview_started: { hairstyle_id: string };
  ai_preview_completed: { hairstyle_id: string; reused_cache?: boolean };
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function isAnalyticsConfigured(): boolean {
  const id = (siteConfig.gaMeasurementId || "").trim();
  return /^G-[A-Z0-9]+$/i.test(id);
}

export function getAnalyticsConsent(): AnalyticsConsentState {
  if (!isBrowser()) return "unset";
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    if (value === "granted" || value === "denied") return value;
    return "unset";
  } catch {
    return "unset";
  }
}

function updateGtagConsent(analyticsStorage: "granted" | "denied"): void {
  if (!isBrowser() || typeof window.gtag !== "function") return;
  window.gtag("consent", "update", {
    analytics_storage: analyticsStorage,
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

export function setAnalyticsConsent(consent: Exclude<AnalyticsConsentState, "unset">): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(CONSENT_KEY, consent);
    updateGtagConsent(consent === "granted" ? "granted" : "denied");
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: consent }));
  } catch {
    // Ignore storage access errors safely.
  }
}

export function clearAnalyticsConsent(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(CONSENT_KEY);
    updateGtagConsent("denied");
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: "unset" }));
  } catch {
    // Ignore storage access errors safely.
  }
}

const GA4_ONLY_EVENTS = new Set<AnalyticsEventName>([
  "hairstyle_page_view",
  "hairstyle_selected",
  "ai_preview_started",
  "ai_preview_completed",
]);

/**
 * Safely dispatches a GA4 custom event only when:
 * 1. NEXT_PUBLIC_GA_MEASUREMENT_ID is configured
 * 2. The user has explicitly granted analytics consent
 * 3. window.gtag has been loaded
 */
export function trackEvent<E extends AnalyticsEventName>(
  eventName: E,
  params: AnalyticsEventParamsMap[E]
): boolean {
  if (!isBrowser()) return false;

  const cleanParams = sanitizeEventParams(params);
  const hairstyleId =
    typeof cleanParams.hairstyle_id === "string"
      ? cleanParams.hairstyle_id
      : null;

  if (!GA4_ONLY_EVENTS.has(eventName)) {
    // Send to centralized Phase 1 analytics (respects decline choice)
    void trackCentralizedEvent({
      eventName: eventName as Exclude<
        AnalyticsEventName,
        | "hairstyle_page_view"
        | "hairstyle_selected"
        | "ai_preview_started"
        | "ai_preview_completed"
      >,
      featurePhase: "phase1",
      hairstyleId,
      metadata: cleanParams,
    });
  }

  if (!isAnalyticsConfigured()) return false;
  if (getAnalyticsConsent() !== "granted") return false;
  if (typeof window.gtag !== "function") return false;

  window.gtag("event", eventName, cleanParams);
  return true;
}

const FORBIDDEN_PARAM_KEY_PATTERN =
  /(email|name|phone|photo|image|url|token|auth|password|secret|selfie|base64)/i;

/**
 * Defensive sanitizer that strips unexpected object values, PII/URL keys,
 * URL/email-like strings, and limits string length to prevent accidental PII leakage.
 */
export function sanitizeEventParams<T extends Record<string, unknown>>(
  params: T
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (FORBIDDEN_PARAM_KEY_PATTERN.test(key)) continue;
    if (typeof value === "boolean" || typeof value === "number") {
      clean[key] = value;
    } else if (typeof value === "string") {
      if (
        /^(https?:|data:|blob:)/i.test(value.trim()) ||
        value.includes("@")
      ) {
        continue;
      }
      clean[key] = value.slice(0, 64);
    }
  }
  return clean;
}
