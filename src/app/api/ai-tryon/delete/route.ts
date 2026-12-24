import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured } from "@/config/ai";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const PRIVATE_BUCKET = "ai-tryon-private";

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ ok: true, demo: true });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    requestId?: string;
  };

  const adminClient = createSupabaseAdminClient()!;

  let query = adminClient
    .from("private_image_metadata")
    .select("id, storage_path")
    .eq("user_id", user.userId)
    .is("deleted_at", null);

  if (body.requestId) {
    query = query.eq("request_id", body.requestId);
  }

  const { data: rows } = await query;

  if (rows && rows.length > 0) {
    const paths = rows.map((r) => r.storage_path);
    await adminClient.storage.from(PRIVATE_BUCKET).remove(paths);

    const ids = rows.map((r) => r.id);
    await adminClient
      .from("private_image_metadata")
      .update({ deleted_at: new Date().toISOString() })
      .in("id", ids);
  }

  return NextResponse.json({ ok: true, deletedCount: rows?.length ?? 0 });
}
