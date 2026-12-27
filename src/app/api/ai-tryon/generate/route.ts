import { NextResponse } from "next/server";
import {
  CONSENT_STATEMENT_EN,
  getAiServerConfig,
  isSupabaseAdminConfigured,
} from "@/config/ai";
import { getHairstyleById } from "@/data/hairstyles";
import { getAiImageProvider } from "@/features/ai-tryon/provider";
import {
  computePhotoSha256,
  validateUploadedImageBuffer,
} from "@/lib/image-validation";
import { prepareImageForAiEdit } from "@/lib/server-image";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const PRIVATE_BUCKET = "ai-tryon-private";
const SIGNED_URL_TTL_SECONDS = 900; // 15 minutes

export async function POST(request: Request) {
  const cfg = getAiServerConfig();

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        errorCode: "supabase_not_configured",
        message: "Supabase is not configured. Use Demo Mode locally.",
      },
      { status: 503 }
    );
  }

  // 1. Verify user identity & verified email
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      {
        errorCode: "unauthenticated",
        message: "Please sign in with a verified email to generate AI previews.",
      },
      { status: 401 }
    );
  }

  if (!user.emailVerified) {
    return NextResponse.json(
      {
        errorCode: "email_unverified",
        message: "Please verify your email address before generating a free AI preview.",
      },
      { status: 403 }
    );
  }

  const formData = await request.formData();
  const hairstyleId = String(formData.get("hairstyleId") || "");
  const consentAccepted = formData.get("consentAccepted") === "true";
  const idempotencyKey = formData.get("idempotencyKey")
    ? String(formData.get("idempotencyKey")).slice(0, 64)
    : null;
  const file = formData.get("image");

  // 2. Verify explicit consent
  if (!consentAccepted) {
    return NextResponse.json(
      {
        errorCode: "missing_consent",
        message: "You must accept the photo-processing consent statement first.",
      },
      { status: 400 }
    );
  }

  // 3. Validate hairstyle
  const hairstyle = getHairstyleById(hairstyleId);
  if (!hairstyle) {
    return NextResponse.json(
      { errorCode: "invalid_hairstyle", message: "Selected hairstyle was not found." },
      { status: 400 }
    );
  }

  // 4. Validate uploaded image on server
  if (!(file instanceof File)) {
    return NextResponse.json(
      { errorCode: "missing_image", message: "Please upload a front-facing selfie." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const imageBuffer = Buffer.from(arrayBuffer);
  const validation = validateUploadedImageBuffer(
    imageBuffer,
    file.type,
    cfg.maxImageSizeMb
  );

  if (!validation.valid || !validation.detectedMime) {
    return NextResponse.json(
      {
        errorCode: validation.errorCode || "invalid_image",
        message: `Invalid image. Upload JPG, PNG, or WebP up to ${cfg.maxImageSizeMb} MB.`,
      },
      { status: 400 }
    );
  }

  const provider = getAiImageProvider();
  if (!provider) {
    return NextResponse.json(
      {
        errorCode: "ai_not_configured",
        message: "AI image provider is not configured on the server.",
      },
      { status: 503 }
    );
  }

  const adminClient = createSupabaseAdminClient()!;

  const userDailyLimit = user.isAdmin
    ? cfg.adminDailyPreviewLimit
    : cfg.freePreviewLimit;

  // Ensure verified user has their daily free credit row
  const { error: creditInitErr } = await adminClient.rpc(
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

  if (creditInitErr) {
    const isPerm = creditInitErr.code === "42501";
    return NextResponse.json(
      {
        errorCode: isPerm ? "database_permission_denied" : "database_setup_error",
        message: isPerm
          ? "Database permission denied (42501). Run supabase/migrations/20261225_003_grant_table_permissions.sql in Supabase SQL Editor."
          : `Database setup error (${creditInitErr.code || "unknown"}): ${creditInitErr.message}`,
      },
      { status: 500 }
    );
  }

  // Record consent audit log
  await adminClient.from("consent_records").insert({
    user_id: user.userId,
    consent_type: "ai_virtual_tryon",
    consent_text_version: CONSENT_STATEMENT_EN.slice(0, 64),
    accepted: true,
  });

  const photoHash = computePhotoSha256(imageBuffer);

  // 5. Atomic reservation (checks kill switch, cache, daily IST credits, daily global limit, monthly budget)
  const { data: reservation, error: reserveErr } = await adminClient.rpc(
    "reserve_ai_generation",
    {
      p_user_id: user.userId,
      p_hairstyle_id: hairstyle.id,
      p_hairstyle_name: hairstyle.name,
      p_photo_hash: photoHash,
      p_provider: provider.providerName,
      p_model: provider.modelName,
      p_daily_limit: cfg.dailyGlobalLimit,
      p_monthly_budget_inr: cfg.monthlyBudgetInr,
      p_estimated_cost_inr: cfg.estimatedCostPerGenInr,
      p_retention_hours: cfg.imageRetentionHours,
      p_idempotency_key: idempotencyKey,
      p_is_admin: user.isAdmin,
      p_user_daily_limit: userDailyLimit,
    }
  );

  if (reserveErr || !reservation) {
    return NextResponse.json(
      { errorCode: "reservation_error", message: "Could not reserve AI preview." },
      { status: 500 }
    );
  }

  if (!reservation.ok) {
    const reason = reservation.reason as string;
    const statusMap: Record<string, number> = {
      insufficient_credits: 402,
      daily_limit_reached: 429,
      monthly_budget_exhausted: 503,
      disabled: 503,
      duplicate_in_flight: 409,
    };
    const msgMap: Record<string, string> = {
      insufficient_credits:
        `You have used your daily free AI allowance (${userDailyLimit}/day). Your free allowance resets at 12:00 AM IST.`,
      daily_limit_reached:
        "Free AI previews are temporarily unavailable. Please try again later.",
      monthly_budget_exhausted:
        "Free AI previews are temporarily unavailable. Please try again later.",
      disabled:
        "Free AI previews are temporarily unavailable. Please try again later.",
      duplicate_in_flight:
        "A preview request is already in progress. Please wait a moment.",
    };
    return NextResponse.json(
      {
        errorCode: reason,
        message: msgMap[reason] || "AI preview unavailable.",
      },
      { status: statusMap[reason] ?? 400 }
    );
  }

  // Reuse unexpired cached preview for the same user + hairstyle + photo
  if (reservation.cached) {
    const [origSigned, prevSigned] = await Promise.all([
      adminClient.storage
        .from(PRIVATE_BUCKET)
        .createSignedUrl(reservation.original_storage_path, SIGNED_URL_TTL_SECONDS),
      adminClient.storage
        .from(PRIVATE_BUCKET)
        .createSignedUrl(reservation.preview_storage_path, SIGNED_URL_TTL_SECONDS),
    ]);

    if (origSigned.data?.signedUrl && prevSigned.data?.signedUrl) {
      return NextResponse.json({
        requestId: reservation.request_id,
        isDemo: false,
        reusedCache: true,
        hairstyleId: hairstyle.id,
        hairstyleName: hairstyle.name,
        originalUrl: origSigned.data.signedUrl,
        previewUrl: prevSigned.data.signedUrl,
        expiresAt: reservation.expires_at,
        remainingCredits: reservation.remaining_credits,
        providerName: provider.providerName,
      });
    }
  }

  const requestId = reservation.request_id as string;
  const expiresAt = reservation.expires_at as string;

  // 6. Prepare image (resize < 512x512 for Cloudflare FLUX.2 Klein 4B) and call AI provider
  let aiInputBuffer: Buffer = imageBuffer;
  let aiInputMime: "image/jpeg" | "image/png" | "image/webp" =
    validation.detectedMime;
  let outputWidth: number | undefined;
  let outputHeight: number | undefined;

  if (provider.providerName === "Cloudflare Workers AI") {
    try {
      const prepared = await prepareImageForAiEdit(imageBuffer);
      aiInputBuffer = prepared.buffer;
      aiInputMime = prepared.mimeType;
      outputWidth = prepared.outputWidth;
      outputHeight = prepared.outputHeight;
    } catch {
      const { data: finalized } = await adminClient.rpc(
        "finalize_ai_generation",
        {
          p_request_id: requestId,
          p_success: false,
          p_actual_cost_inr: 0,
          p_duration_ms: 0,
          p_error_code: "image_preprocessing_failed",
        }
      );
      return NextResponse.json(
        {
          errorCode: "invalid_image",
          message:
            "Could not process uploaded image. Your credit has been refunded.",
          remainingCredits:
            finalized?.remaining_credits ?? reservation.remaining_credits + 1,
        },
        { status: 400 }
      );
    }
  }

  const aiResult = await provider.editHairstyle({
    imageBuffer: aiInputBuffer,
    mimeType: aiInputMime,
    hairstyle,
    width: outputWidth,
    height: outputHeight,
  });

  // Sanitized server log (never logs tokens or user image data)
  console.info("[AI Try-On]", {
    requestId,
    provider: aiResult.providerName,
    model: aiResult.modelName,
    success: aiResult.success,
    httpStatus: aiResult.httpStatus ?? null,
    errorCode: aiResult.errorCode ?? null,
    durationMs: aiResult.durationMs,
    neuronUsage: aiResult.neuronUsage ?? null,
  });

  if (!aiResult.success || !aiResult.outputBuffer) {
    const { data: finalized } = await adminClient.rpc("finalize_ai_generation", {
      p_request_id: requestId,
      p_success: false,
      p_actual_cost_inr: aiResult.actualCostInr,
      p_duration_ms: aiResult.durationMs,
      p_error_code: aiResult.errorCode || "provider_failed",
    });

    const friendlyMessage =
      aiResult.errorMessage ||
      `AI preview generation failed (${aiResult.errorCode || "provider_failed"}). Your credit has been refunded automatically.`;

    return NextResponse.json(
      {
        errorCode: "generation_failed",
        providerErrorCode: aiResult.errorCode || "provider_failed",
        message: `${friendlyMessage} Your credit has been refunded automatically.`,
        remainingCredits: finalized?.remaining_credits ?? reservation.remaining_credits + 1,
      },
      { status: aiResult.errorCode === "provider_rate_limit" ? 429 : 502 }
    );
  }

  // 7. Store original + preview in private bucket (never public URLs)
  const origExt =
    validation.detectedMime === "image/png"
      ? "png"
      : validation.detectedMime === "image/webp"
        ? "webp"
        : "jpg";
  const prevMime = aiResult.outputMimeType || "image/png";
  const prevExt = prevMime.includes("jpeg") ? "jpg" : prevMime.includes("webp") ? "webp" : "png";

  const origPath = `${user.userId}/${requestId}/original.${origExt}`;
  const prevPath = `${user.userId}/${requestId}/preview.${prevExt}`;

  const [upOrig, upPrev] = await Promise.all([
    adminClient.storage
      .from(PRIVATE_BUCKET)
      .upload(origPath, imageBuffer, { contentType: validation.detectedMime, upsert: true }),
    adminClient.storage
      .from(PRIVATE_BUCKET)
      .upload(prevPath, aiResult.outputBuffer, { contentType: prevMime, upsert: true }),
  ]);

  if (upOrig.error || upPrev.error) {
    await adminClient.rpc("finalize_ai_generation", {
      p_request_id: requestId,
      p_success: false,
      p_actual_cost_inr: aiResult.actualCostInr,
      p_duration_ms: aiResult.durationMs,
      p_error_code: "storage_upload_failed",
    });

    return NextResponse.json(
      {
        errorCode: "storage_failed",
        message: "Could not save preview securely. Your credit has been refunded.",
      },
      { status: 500 }
    );
  }

  await adminClient.from("private_image_metadata").insert([
    {
      user_id: user.userId,
      request_id: requestId,
      kind: "original",
      storage_path: origPath,
      mime_type: validation.detectedMime,
      size_bytes: imageBuffer.length,
      expires_at: expiresAt,
    },
    {
      user_id: user.userId,
      request_id: requestId,
      kind: "preview",
      storage_path: prevPath,
      mime_type: prevMime,
      size_bytes: aiResult.outputBuffer.length,
      expires_at: expiresAt,
    },
  ]);

  const { data: finalized } = await adminClient.rpc("finalize_ai_generation", {
    p_request_id: requestId,
    p_success: true,
    p_actual_cost_inr: aiResult.actualCostInr,
    p_duration_ms: aiResult.durationMs,
    p_original_path: origPath,
    p_preview_path: prevPath,
  });

  const [origSigned, prevSigned] = await Promise.all([
    adminClient.storage
      .from(PRIVATE_BUCKET)
      .createSignedUrl(origPath, SIGNED_URL_TTL_SECONDS),
    adminClient.storage
      .from(PRIVATE_BUCKET)
      .createSignedUrl(prevPath, SIGNED_URL_TTL_SECONDS),
  ]);

  return NextResponse.json({
    requestId,
    isDemo: false,
    reusedCache: false,
    hairstyleId: hairstyle.id,
    hairstyleName: hairstyle.name,
    originalUrl: origSigned.data?.signedUrl || "",
    previewUrl: prevSigned.data?.signedUrl || "",
    expiresAt,
    remainingCredits: finalized?.remaining_credits ?? reservation.remaining_credits,
    providerName: provider.providerName,
  });
}
