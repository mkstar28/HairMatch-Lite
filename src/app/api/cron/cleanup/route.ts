import { NextResponse } from "next/server";
import { getAiServerConfig, isSupabaseAdminConfigured } from "@/config/ai";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const PRIVATE_BUCKET = "ai-tryon-private";

/**
 * Scheduled 24-hour image cleanup endpoint.
 * Call via Vercel Cron or external scheduler with:
 *   Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: Request) {
  const cfg = getAiServerConfig();
  const authHeader = request.headers.get("authorization") || "";
  const cronHeader = request.headers.get("x-cron-secret") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : cronHeader.trim();

  if (!cfg.cronSecret || token !== cfg.cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ ok: true, cleaned: 0, note: "Supabase not configured" });
  }

  const adminClient = createSupabaseAdminClient()!;
  const nowIso = new Date().toISOString();

  const { data: expired } = await adminClient
    .from("private_image_metadata")
    .select("id, storage_path")
    .lte("expires_at", nowIso)
    .is("deleted_at", null)
    .limit(200);

  if (!expired || expired.length === 0) {
    return NextResponse.json({ ok: true, cleaned: 0 });
  }

  const paths = expired.map((r) => r.storage_path);
  await adminClient.storage.from(PRIVATE_BUCKET).remove(paths);

  const ids = expired.map((r) => r.id);
  await adminClient
    .from("private_image_metadata")
    .update({ deleted_at: nowIso })
    .in("id", ids);

  return NextResponse.json({ ok: true, cleaned: expired.length });
}
