import { NextResponse } from "next/server";
import { getAiServerConfig, isSupabaseAdminConfigured } from "@/config/ai";
import {
  aggregateAnalyticsReport,
  buildAnalyticsCsv,
  type RawAnalyticsEvent,
  type RawGenerationRecord,
} from "@/features/analytics/aggregation";
import { getDevAnalyticsEvents } from "@/features/analytics/dev-store";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AnalyticsDatePreset } from "@/types/ai-tryon";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const preset = (url.searchParams.get("preset") || "30d") as AnalyticsDatePreset;
  const customStart = url.searchParams.get("start") || undefined;
  const customEnd = url.searchParams.get("end") || undefined;
  const includeDev = url.searchParams.get("includeDev") === "true";
  const format = url.searchParams.get("format") || "json";

  const cfg = getAiServerConfig();

  let events: RawAnalyticsEvent[] = [];
  let generations: RawGenerationRecord[] = [];
  let registeredUsers = 0;
  let freeCreditsAllocated = 0;

  if (isSupabaseAdminConfigured()) {
    const adminClient = createSupabaseAdminClient()!;
    const [evRes, genRes, userCountRes, creditRes] = await Promise.all([
      adminClient
        .from("analytics_events")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(10000),
      adminClient
        .from("ai_generation_requests")
        .select(
          "id, user_id, hairstyle_id, hairstyle_name, status, estimated_cost_inr, actual_cost_inr, duration_ms, created_at"
        )
        .limit(5000),
      adminClient
        .from("user_profiles")
        .select("*", { count: "exact", head: true }),
      adminClient
        .from("credit_balances")
        .select("free_credits_allocated"),
    ]);

    events = (evRes.data ?? []) as RawAnalyticsEvent[];
    generations = (genRes.data ?? []) as RawGenerationRecord[];
    registeredUsers = userCountRes.count ?? 0;
    freeCreditsAllocated = (creditRes.data ?? []).reduce(
      (sum, row) => sum + Number(row.free_credits_allocated ?? 0),
      0
    );
  } else {
    events = getDevAnalyticsEvents();
  }

  const report = aggregateAnalyticsReport({
    events,
    generations,
    registeredUsers,
    freeCreditsAllocated,
    monthlyBudgetInr: cfg.monthlyBudgetInr,
    preset,
    customStart,
    customEnd,
    includeDevAndTest: includeDev,
  });

  if (format === "csv") {
    const csv = buildAnalyticsCsv(report);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="hairmatch-analytics-${preset}.csv"`,
      },
    });
  }

  return NextResponse.json(report);
}
