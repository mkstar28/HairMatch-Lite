import { getAnalyticsConsent, sanitizeEventParams } from "@/features/analytics/analytics";
import type {
  AnalyticsFeaturePhase,
  CentralizedAnalyticsEventName,
} from "@/types/ai-tryon";

const VISITOR_ID_KEY = "hairmatch_lite_visitor_id_v1";
const RETURNING_FLAG_KEY = "hairmatch_lite_has_visited_v1";
const SESSION_ID_KEY = "hairmatch_lite_session_id_v1";
const SESSION_DEDUP_PREFIX = "hairmatch_lite_dedup_";

function randomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateVisitorContext(): {
  visitorId: string;
  sessionId: string;
  isReturning: boolean;
} {
  if (typeof window === "undefined") {
    return { visitorId: "ssr", sessionId: "ssr", isReturning: false };
  }

  let visitorId = "anon";
  let sessionId = "sess";
  let isReturning = false;

  try {
    const existingVisitor = window.localStorage.getItem(VISITOR_ID_KEY);
    if (existingVisitor) {
      visitorId = existingVisitor;
      isReturning = window.localStorage.getItem(RETURNING_FLAG_KEY) === "1";
    } else {
      visitorId = randomId();
      window.localStorage.setItem(VISITOR_ID_KEY, visitorId);
      window.localStorage.setItem(RETURNING_FLAG_KEY, "1");
    }

    const existingSession = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (existingSession) {
      sessionId = existingSession;
    } else {
      sessionId = randomId();
      window.sessionStorage.setItem(SESSION_ID_KEY, sessionId);
    }
  } catch {
    // Ignore privacy-mode storage blocks.
  }

  return { visitorId, sessionId, isReturning };
}

export interface TrackCentralizedEventInput {
  eventName: CentralizedAnalyticsEventName;
  featurePhase: AnalyticsFeaturePhase;
  hairstyleId?: string | null;
  isDemo?: boolean;
  metadata?: Record<string, string | number | boolean>;
  dedupeKey?: string;
}

/**
 * Sends a non-PII analytics event to `/api/analytics/event` (when consent is not denied).
 * Automated browser tests (`navigator.webdriver`) are flagged so production reports exclude them.
 */
export async function trackCentralizedEvent(
  input: TrackCentralizedEventInput
): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (getAnalyticsConsent() === "denied") return false;

  // Session-level deduplication prevents double-counting from React re-renders or refreshes
  if (input.dedupeKey) {
    try {
      const storageKey = `${SESSION_DEDUP_PREFIX}${input.dedupeKey}`;
      if (window.sessionStorage.getItem(storageKey)) {
        return false;
      }
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // Continue even if sessionStorage is unavailable.
    }
  }

  const { visitorId, sessionId } = getOrCreateVisitorContext();
  const isAutomated = Boolean(
    typeof navigator !== "undefined" && navigator.webdriver
  );

  try {
    await fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventName: input.eventName,
        featurePhase: input.featurePhase,
        anonymousVisitorId: visitorId,
        sessionId,
        hairstyleId: input.hairstyleId ?? null,
        isDemo: Boolean(input.isDemo),
        isAutomated,
        metadata: input.metadata ? sanitizeEventParams(input.metadata) : {},
      }),
    });
    return true;
  } catch {
    return false;
  }
}
