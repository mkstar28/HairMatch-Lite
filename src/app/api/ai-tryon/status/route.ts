import { NextResponse } from "next/server";
import {
  getAiServerConfig,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/config/ai";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { UserAiStatus } from "@/types/ai-tryon";

export async function GET() {
  const cfg = getAiServerConfig();
  const supabaseConfigured = isSupabaseConfigured();
  const providerName =
    cfg.aiProvider === "openai"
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
      freeCreditsAllocated: 0,
      supabaseConfigured: true,
      aiConfigured: cfg.isAiConfigured,
      aiProviderName: providerName,
      generationsDisabled,
    };
    return NextResponse.json(status);
  }

  const { data: creditRow } = await adminClient.rpc("ensure_user_free_credit", {
    p_user_id: user.userId,
    p_email: user.email,
    p_email_verified: user.emailVerified,
    p_free_limit: cfg.freePreviewLimit,
  });

  const row = Array.isArray(creditRow) ? creditRow[0] : creditRow;

  const status: UserAiStatus = {
    isAuthenticated: true,
    isEmailVerified: user.emailVerified,
    isAdmin: user.isAdmin,
    userEmail: user.email,
    creditsBalance: Number(row?.balance ?? 0),
    freeCreditsAllocated: Number(row?.free_credits_allocated ?? 0),
    supabaseConfigured: true,
    aiConfigured: cfg.isAiConfigured,
    aiProviderName: providerName,
    generationsDisabled,
  };

  return NextResponse.json(status);
}
