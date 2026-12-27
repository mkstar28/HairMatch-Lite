import { NextResponse } from "next/server";
import {
  getAiServerConfig,
  getNextIstMidnightIso,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/config/ai";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { UserAiStatus } from "@/types/ai-tryon";

export async function GET() {
  const cfg = getAiServerConfig();
  const supabaseConfigured = isSupabaseConfigured();
  const nextResetAt = getNextIstMidnightIso();
  const providerName =
    cfg.aiProvider === "cloudflare"
      ? "Cloudflare Workers AI"
      : cfg.aiProvider === "openai"
        ? "OpenAI Images"
        : cfg.aiProvider === "mock"
          ? "Mock AI Provider"
          : cfg.aiProvider;

  if (!supabaseConfigured || !isSupabaseAdminConfigured()) {
    const status: UserAiStatus = {
      isAuthenticated: false,
      isEmailVerified: false,
      isAdmin: false,
      userEmail: null,
      creditsBalance: 0,
      dailyFreeCredits: 0,
      dailyFreeLimit: cfg.freePreviewLimit,
      paidCredits: 0,
      nextResetAt,
      freeCreditsAllocated: 0,
      supabaseConfigured: false,
      aiConfigured: cfg.isAiConfigured,
      aiProviderName: providerName,
      generationsDisabled: false,
    };
    return NextResponse.json(status);
  }

  const user = await getAuthenticatedUser();
  const adminClient = createSupabaseAdminClient()!;

  const { data: settings } = await adminClient
    .from("ai_settings")
    .select("generations_disabled")
    .eq("id", 1)
    .maybeSingle();

  const generationsDisabled = Boolean(settings?.generations_disabled);

  if (!user) {
    const status: UserAiStatus = {
      isAuthenticated: false,
      isEmailVerified: false,
      isAdmin: false,
      userEmail: null,
      creditsBalance: 0,
      dailyFreeCredits: 0,
      dailyFreeLimit: cfg.freePreviewLimit,
      paidCredits: 0,
      nextResetAt,
      freeCreditsAllocated: 0,
      supabaseConfigured: true,
      aiConfigured: cfg.isAiConfigured,
      aiProviderName: providerName,
      generationsDisabled,
    };
    return NextResponse.json(status);
  }

  const { data: creditRow, error: creditErr } = await adminClient.rpc(
    "ensure_user_free_credit",
    {
      p_user_id: user.userId,
      p_email: user.email,
      p_email_verified: user.emailVerified,
      p_free_limit: cfg.freePreviewLimit,
      p_is_admin: user.isAdmin,
      p_admin_daily_limit: cfg.adminDailyPreviewLimit,
    }
  );

  if (creditErr) {
    return NextResponse.json(
      {
        isAuthenticated: true,
        isEmailVerified: user.emailVerified,
        isAdmin: user.isAdmin,
        userEmail: user.email,
        creditsBalance: 0,
        dailyFreeCredits: 0,
        dailyFreeLimit: user.isAdmin
          ? cfg.adminDailyPreviewLimit
          : cfg.freePreviewLimit,
        paidCredits: 0,
        nextResetAt,
        freeCreditsAllocated: 0,
        supabaseConfigured: true,
        aiConfigured: cfg.isAiConfigured,
        aiProviderName: providerName,
        generationsDisabled,
      } satisfies UserAiStatus,
      { status: 200 }
    );
  }

  const row = Array.isArray(creditRow) ? creditRow[0] : creditRow;
  const paidCredits = Number(row?.balance ?? 0);
  const dailyFreeCredits = Number(row?.daily_free_balance ?? 0);
  const dailyFreeLimit = Number(
    row?.daily_limit ??
      (user.isAdmin ? cfg.adminDailyPreviewLimit : cfg.freePreviewLimit)
  );

  const status: UserAiStatus = {
    isAuthenticated: true,
    isEmailVerified: user.emailVerified,
    isAdmin: user.isAdmin,
    userEmail: user.email,
    creditsBalance: dailyFreeCredits + paidCredits,
    dailyFreeCredits,
    dailyFreeLimit,
    paidCredits,
    nextResetAt,
    freeCreditsAllocated: Number(row?.free_credits_allocated ?? 0),
    supabaseConfigured: true,
    aiConfigured: cfg.isAiConfigured,
    aiProviderName: providerName,
    generationsDisabled,
  };

  return NextResponse.json(status);
}
