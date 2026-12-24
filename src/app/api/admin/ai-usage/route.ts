import { NextResponse } from "next/server";
import { getAiServerConfig, isSupabaseAdminConfigured } from "@/config/ai";
import { calculateAverageCostPerSuccess } from "@/features/ai-tryon/budget";
import { getKolkataDateRange } from "@/features/analytics/aggregation";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AdminAiUsageSummary } from "@/types/ai-tryon";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const cfg = getAiServerConfig();
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const adminClient = createSupabaseAdminClient()!;
  const todayRange = getKolkataDateRange("today");
  const monthRange = getKolkataDateRange("month");

  const [
    { count: totalUsers },
    { data: settings },
    { data: monthRequests },
    { data: allRequests },
  ] = await Promise.all([
    adminClient.from("user_profiles").select("*", { count: "exact", head: true }),
    adminClient
      .from("ai_settings")
      .select("generations_disabled")
      .eq("id", 1)
      .maybeSingle(),
    adminClient
      .from("ai_generation_requests")
      .select("status, estimated_cost_inr, actual_cost_inr, created_at")
      .gte("created_at", monthRange.startIso),
    adminClient
      .from("ai_generation_requests")
      .select("hairstyle_id, hairstyle_name, status"),
  ]);

  const todayStartMs = new Date(todayRange.startIso).getTime();
  let dailyUsageCount = 0;
  let monthlyUsageCount = 0;
  let estimatedMonthlyCostInr = 0;
  let actualMonthlyCostInr = 0;

  for (const r of monthRequests ?? []) {
    if (r.status === "succeeded" || r.status === "failed" || r.status === "processing") {
      monthlyUsageCount += 1;
      estimatedMonthlyCostInr += Number(r.estimated_cost_inr ?? 0);
      actualMonthlyCostInr += Number(r.actual_cost_inr ?? r.estimated_cost_inr ?? 0);
      if (new Date(r.created_at).getTime() >= todayStartMs) {
        dailyUsageCount += 1;
      }
    }
  }

  let successfulGenerations = 0;
  let failedGenerations = 0;
  const styleCounts = new Map<string, { name: string; count: number }>();

  for (const r of allRequests ?? []) {
    if (r.status === "succeeded") successfulGenerations += 1;
    if (r.status === "failed") failedGenerations += 1;
    if (r.status === "succeeded" || r.status === "failed") {
      const prev = styleCounts.get(r.hairstyle_id);
      styleCounts.set(r.hairstyle_id, {
        name: r.hairstyle_name,
        count: (prev?.count ?? 0) + 1,
      });
    }
  }

  const mostRequestedHairstyles = Array.from(styleCounts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 6)
    .map(([hairstyleId, info]) => ({
      hairstyleId,
      hairstyleName: info.name,
      count: info.count,
    }));

  const summary: AdminAiUsageSummary = {
    totalUsers: totalUsers ?? 0,
    totalFreePreviewsGenerated: successfulGenerations,
    successfulGenerations,
    failedGenerations,
    dailyUsageCount,
    dailyLimit: cfg.dailyGlobalLimit,
    monthlyUsageCount,
    estimatedMonthlyCostInr: Number(estimatedMonthlyCostInr.toFixed(2)),
    actualMonthlyCostInr: Number(actualMonthlyCostInr.toFixed(2)),
    monthlyBudgetInr: cfg.monthlyBudgetInr,
    remainingMonthlyBudgetInr: Math.max(
      0,
      Number((cfg.monthlyBudgetInr - actualMonthlyCostInr).toFixed(2))
    ),
    averageCostPerSuccessInr: calculateAverageCostPerSuccess(
      actualMonthlyCostInr,
      successfulGenerations
    ),
    generationsDisabled: Boolean(settings?.generations_disabled),
    mostRequestedHairstyles,
  };

  return NextResponse.json(summary);
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const body = (await request.json()) as { generationsDisabled?: boolean };
  const adminClient = createSupabaseAdminClient()!;

  const { error } = await adminClient
    .from("ai_settings")
    .upsert({
      id: 1,
      generations_disabled: Boolean(body.generationsDisabled),
      updated_by: user.userId,
      updated_at: new Date().toISOString(),
    });

  if (error) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    generationsDisabled: Boolean(body.generationsDisabled),
  });
}
