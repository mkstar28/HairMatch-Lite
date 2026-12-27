import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured } from "@/config/ai";
import {
  buildReferenceHairstylePrompt,
  REFERENCE_HAIRSTYLE_SPECS,
  type ReferenceHairstyleSpec,
} from "@/data/hairstyles/reference-specs";
import {
  generateGeminiHairstyleReference,
  getGeminiReferenceConfig,
} from "@/features/ai-references/gemini-image";
import { invalidateHairstyleImageCache } from "@/lib/hairstyle-images";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const REFERENCE_BUCKET = "hairstyle-references";

interface ReferenceRow {
  slug: string;
  hairstyle_id: string;
  name: string;
  description: string;
  model_used: string;
  storage_path: string;
  image_url: string;
  status: "pending" | "generating" | "succeeded" | "failed";
  error_message: string | null;
  updated_at: string;
}

async function generateAndSaveOne(
  spec: ReferenceHairstyleSpec,
  forceRegenerate: boolean
) {
  const adminClient = createSupabaseAdminClient()!;
  const geminiCfg = getGeminiReferenceConfig();

  // Avoid regenerating if a saved image already exists unless explicitly forced
  if (!forceRegenerate) {
    const { data: existing } = await adminClient
      .from("hairstyle_references")
      .select("slug, status, image_url")
      .eq("slug", spec.slug)
      .maybeSingle();

    if (existing?.status === "succeeded" && existing.image_url) {
      return {
        slug: spec.slug,
        name: spec.name,
        status: "skipped" as const,
        imageUrl: existing.image_url,
      };
    }
  }

  const prompt = buildReferenceHairstylePrompt(spec);

  const genResult = await generateGeminiHairstyleReference(spec);
  if (!genResult.ok || !genResult.imageBuffer) {
    await adminClient.from("hairstyle_references").upsert({
      slug: spec.slug,
      hairstyle_id: spec.hairstyleId,
      name: spec.name,
      description: spec.description,
      prompt,
      model_used: geminiCfg.model,
      storage_path: "",
      image_url: "",
      status: "failed",
      error_message: genResult.message || genResult.errorCode || "Generation failed",
      metadata: { errorCode: genResult.errorCode },
      updated_at: new Date().toISOString(),
    });

    return {
      slug: spec.slug,
      name: spec.name,
      status: "failed" as const,
      errorCode: genResult.errorCode,
      message: genResult.message,
    };
  }

  const mime = genResult.mimeType || "image/png";
  const ext = mime.includes("jpeg") ? "jpg" : mime.includes("webp") ? "webp" : "png";
  const storagePath = `${spec.slug}.${ext}`;

  const { error: uploadErr } = await adminClient.storage
    .from(REFERENCE_BUCKET)
    .upload(storagePath, genResult.imageBuffer, {
      contentType: mime,
      upsert: true,
    });

  if (uploadErr) {
    await adminClient.from("hairstyle_references").upsert({
      slug: spec.slug,
      hairstyle_id: spec.hairstyleId,
      name: spec.name,
      description: spec.description,
      prompt,
      model_used: genResult.modelUsed,
      storage_path: storagePath,
      image_url: "",
      status: "failed",
      error_message: `Storage upload failed: ${uploadErr.message}`,
      updated_at: new Date().toISOString(),
    });

    return {
      slug: spec.slug,
      name: spec.name,
      status: "failed" as const,
      errorCode: "storage_upload_failed",
      message: uploadErr.message,
    };
  }

  const { data: publicUrlData } = adminClient.storage
    .from(REFERENCE_BUCKET)
    .getPublicUrl(storagePath);

  const imageUrl = `${publicUrlData.publicUrl}?v=${Date.now()}`;

  await adminClient.from("hairstyle_references").upsert({
    slug: spec.slug,
    hairstyle_id: spec.hairstyleId,
    name: spec.name,
    description: spec.description,
    prompt,
    model_used: genResult.modelUsed,
    storage_path: storagePath,
    image_url: imageUrl,
    status: "succeeded",
    error_message: null,
    metadata: {
      mimeType: mime,
      bytes: genResult.imageBuffer.length,
      provider: "Google Gemini Nano Banana",
    },
    updated_at: new Date().toISOString(),
  });

  invalidateHairstyleImageCache(spec.slug);

  return {
    slug: spec.slug,
    name: spec.name,
    status: "succeeded" as const,
    imageUrl,
  };
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const geminiCfg = getGeminiReferenceConfig();
  const supabaseConfigured = isSupabaseAdminConfigured();

  let databaseReady = false;
  let databaseError: string | null = null;
  const existingMap = new Map<string, ReferenceRow>();

  if (supabaseConfigured) {
    const adminClient = createSupabaseAdminClient()!;
    const [{ data, error: tableErr }, { error: bucketErr }] = await Promise.all([
      adminClient.from("hairstyle_references").select("*"),
      adminClient.storage.getBucket(REFERENCE_BUCKET),
    ]);

    if (tableErr) {
      if (tableErr.code === "42501") {
        databaseError =
          "Permission denied for table public.hairstyle_references (42501). Run supabase/migrations/20261225_003_grant_table_permissions.sql in Supabase SQL Editor.";
      } else if (tableErr.code === "42P01") {
        databaseError =
          "Table public.hairstyle_references does not exist (42P01). Run supabase/migrations/20261225_002_hairstyle_references.sql.";
      } else {
        databaseError = `Supabase query error (${tableErr.code || "unknown"}): ${tableErr.message}`;
      }
    } else if (bucketErr) {
      databaseError = `Storage bucket "${REFERENCE_BUCKET}" is not ready: ${bucketErr.message}`;
    } else {
      // Empty table (0 rows) is completely valid and ready!
      databaseReady = true;
      for (const row of (data ?? []) as ReferenceRow[]) {
        existingMap.set(row.slug, row);
      }
    }
  } else {
    databaseError =
      "Supabase admin credentials (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are missing.";
  }

  const items = REFERENCE_HAIRSTYLE_SPECS.map((spec) => {
    const row = existingMap.get(spec.slug);
    return {
      slug: spec.slug,
      hairstyleId: spec.hairstyleId,
      name: spec.name,
      description: spec.description,
      status: row?.status ?? "missing",
      imageUrl: row?.image_url || null,
      modelUsed: row?.model_used || geminiCfg.model,
      errorMessage: row?.error_message || null,
      updatedAt: row?.updated_at || null,
    };
  });

  return NextResponse.json({
    geminiConfigured: geminiCfg.isConfigured,
    modelName: geminiCfg.model,
    supabaseConfigured,
    databaseReady,
    databaseError,
    items,
  });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!user.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const geminiCfg = getGeminiReferenceConfig();
  if (!geminiCfg.isConfigured) {
    return NextResponse.json(
      {
        errorCode: "gemini_not_configured",
        message:
          "GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in .env.local or Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        errorCode: "supabase_not_configured",
        message: "Supabase admin configuration is missing.",
      },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: "generate_one" | "generate_bulk";
    slug?: string;
    forceRegenerate?: boolean;
  };

  if (body.action === "generate_one") {
    const spec = REFERENCE_HAIRSTYLE_SPECS.find((s) => s.slug === body.slug);
    if (!spec) {
      return NextResponse.json(
        { errorCode: "invalid_slug", message: "Unknown hairstyle slug." },
        { status: 400 }
      );
    }

    const result = await generateAndSaveOne(spec, Boolean(body.forceRegenerate));
    return NextResponse.json({ ok: result.status !== "failed", result });
  }

  if (body.action === "generate_bulk") {
    const results = [];
    for (const spec of REFERENCE_HAIRSTYLE_SPECS) {
      const res = await generateAndSaveOne(spec, Boolean(body.forceRegenerate));
      results.push(res);
      // Stop early on auth/billing/quota errors so we don't hammer the API
      if (
        res.status === "failed" &&
        (res.errorCode === "gemini_auth_or_billing_error" ||
          res.errorCode === "gemini_quota_or_billing_exhausted")
      ) {
        break;
      }
    }
    return NextResponse.json({ ok: true, results });
  }

  return NextResponse.json(
    { errorCode: "invalid_action", message: "Use generate_one or generate_bulk." },
    { status: 400 }
  );
}
