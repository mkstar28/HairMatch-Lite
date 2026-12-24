import { NextResponse } from "next/server";
import { sanitizeEventParams } from "@/features/analytics/analytics";
import { pushDevAnalyticsEvent } from "@/features/analytics/dev-store";
import type { RawAnalyticsEvent } from "@/features/analytics/aggregation";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const FORBIDDEN_METADATA_KEYS = [
  "email",
  "phone",
  "name",
  "password",
  "apikey",
  "api_key",
  "base64",
  "photo",
  "selfie",
  "image",
  "query",
  "search_text",
];

function stripForbiddenKeys(
  raw: Record<string, unknown>
): Record<string, string | number | boolean> {
  const sanitized = sanitizeEventParams(raw);
  const safe: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(sanitized)) {
    const lower = k.toLowerCase();
    if (!FORBIDDEN_METADATA_KEYS.some((bad) => lower.includes(bad))) {
      safe[k] = v;
    }
  }
  return safe;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventName?: string;
      featurePhase?: "phase1" | "phase2";
      anonymousVisitorId?: string;
      sessionId?: string;
      hairstyleId?: string | null;
      isDemo?: boolean;
      isAutomated?: boolean;
      metadata?: Record<string, unknown>;
    };

    if (!body.eventName || !body.anonymousVisitorId || !body.sessionId) {
      return NextResponse.json(
        { error: "Missing required analytics fields" },
        { status: 400 }
      );
    }

    const user = await getAuthenticatedUser().catch(() => null);
    const isProd = process.env.NODE_ENV === "production" && !body.isAutomated;
    const environment: RawAnalyticsEvent["environment"] = isProd
      ? "production"
      : "development";

    const record: RawAnalyticsEvent = {
      event_name: String(body.eventName).slice(0, 64),
      anonymous_visitor_id: String(body.anonymousVisitorId).slice(0, 64),
      session_id: String(body.sessionId).slice(0, 64),
      user_id: user?.userId ?? null,
      hairstyle_id: body.hairstyleId ? String(body.hairstyleId).slice(0, 64) : null,
      feature_phase: body.featurePhase === "phase2" ? "phase2" : "phase1",
      environment,
      is_demo: Boolean(body.isDemo),
      metadata: body.metadata ? stripForbiddenKeys(body.metadata) : {},
      created_at: new Date().toISOString(),
    };

    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      await adminClient.from("analytics_events").insert(record);
    } else {
      pushDevAnalyticsEvent(record);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
