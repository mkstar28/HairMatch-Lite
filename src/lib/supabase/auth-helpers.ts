import { getAiServerConfig } from "@/config/ai";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export interface AuthenticatedUserContext {
  userId: string;
  email: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUserContext | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const email = user.email?.toLowerCase() ?? null;
  const emailVerified = Boolean(
    user.email_confirmed_at ||
      user.app_metadata?.provider === "google" ||
      user.user_metadata?.email_verified === true
  );
  const cfg = getAiServerConfig();
  let isAdmin = Boolean(email && cfg.adminEmails.includes(email));

  if (!isAdmin) {
    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      const { data: profile } = await adminClient
        .from("user_profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (profile?.role === "admin") {
        isAdmin = true;
      }
    }
  }

  return {
    userId: user.id,
    email,
    emailVerified,
    isAdmin,
  };
}
