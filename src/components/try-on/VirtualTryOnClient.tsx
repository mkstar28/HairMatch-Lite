"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { HairstyleImage } from "@/components/hairstyles/HairstyleImage";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ComparisonSlider } from "@/components/try-on/ComparisonSlider";
import { CREDIT_PACKS } from "@/config/ai";
import { HAIRSTYLES } from "@/data/hairstyles";
import { trackEvent } from "@/features/analytics/analytics";
import { trackCentralizedEvent } from "@/features/analytics/centralized";
import {
  createDemoPreviewDataUrl,
  stripExifAndCompressImage,
  validateClientImageFile,
  type ProcessedSelfie,
} from "@/lib/client-image";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { UserAiStatus, VirtualTryOnResult } from "@/types/ai-tryon";

const SELECTED_STYLE_STORAGE_KEY = "hairmatch_lite_tryon_selected_style_v1";

export function VirtualTryOnClient() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedStyleId, setSelectedStyleId] = useState<string>(() => {
    const slugParam = searchParams.get("style");
    const idParam = searchParams.get("hairstyleId");
    const bySlug = slugParam
      ? HAIRSTYLES.find((h) => h.slug === slugParam)?.id
      : undefined;
    const byId = idParam
      ? HAIRSTYLES.find((h) => h.id === idParam)?.id
      : undefined;
    return bySlug || byId || HAIRSTYLES[0]?.id || "hs-textured-crop";
  });
  const [selfie, setSelfie] = useState<ProcessedSelfie | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletedNotice, setDeletedNotice] = useState(false);
  const [result, setResult] = useState<VirtualTryOnResult | null>(null);

  // Auth & credit status
  const [status, setStatus] = useState<UserAiStatus | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const selectedStyle = useMemo(
    () => HAIRSTYLES.find((h) => h.id === selectedStyleId) || HAIRSTYLES[0],
    [selectedStyleId]
  );

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/ai-tryon/status", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as UserAiStatus;
        setStatus(data);
      }
    } catch {
      // Safe fallback to demo mode
    }
  }, []);

  useEffect(() => {
    const slugParam = searchParams.get("style");
    const idParam = searchParams.get("hairstyleId");
    const matched =
      (slugParam && HAIRSTYLES.find((h) => h.slug === slugParam)) ||
      (idParam && HAIRSTYLES.find((h) => h.id === idParam));

    if (matched) {
      setSelectedStyleId(matched.id);
      try {
        window.sessionStorage.setItem(SELECTED_STYLE_STORAGE_KEY, matched.id);
      } catch {
        // Ignore storage errors
      }
      return;
    }

    try {
      const saved = window.sessionStorage.getItem(SELECTED_STYLE_STORAGE_KEY);
      if (saved && HAIRSTYLES.some((h) => h.id === saved)) {
        setSelectedStyleId(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, [searchParams]);

  useEffect(() => {
    void loadStatus();
    void trackCentralizedEvent({
      eventName: "try_on_page_opened",
      featurePhase: "phase2",
      dedupeKey: "try_on_page_opened",
    });
    void trackCentralizedEvent({
      eventName: "credit_pack_viewed",
      featurePhase: "phase2",
      dedupeKey: "credit_pack_viewed",
    });
  }, [loadStatus]);

  useEffect(() => {
    if (status?.isAuthenticated) {
      try {
        if (window.sessionStorage.getItem("hairmatch_google_login_pending") === "1") {
          window.sessionStorage.removeItem("hairmatch_google_login_pending");
          void trackCentralizedEvent({
            eventName: "returning_visitor_detected",
            featurePhase: "phase2",
            metadata: { auth_provider: "google_completed" },
          });
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, [status?.isAuthenticated]);

  const isDemoMode =
    !status || !status.supabaseConfigured || !status.aiConfigured;

  const handleStyleSelect = (id: string) => {
    setSelectedStyleId(id);
    setResult(null);
    setDeletedNotice(false);
    try {
      window.sessionStorage.setItem(SELECTED_STYLE_STORAGE_KEY, id);
    } catch {
      // Ignore storage errors
    }
    trackEvent("hairstyle_selected", {
      hairstyle_id: id,
      source: "virtual_try_on",
    });
    void trackCentralizedEvent({
      eventName: "try_on_hairstyle_selected",
      featurePhase: "phase2",
      hairstyleId: id,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setGenError(null);
    setDeletedNotice(false);
    setResult(null);

    const check = validateClientImageFile(file, 5);
    if (!check.valid) {
      setUploadError(
        check.reason === "file_too_large"
          ? t.tryOn.fileTooLargeError
          : t.tryOn.invalidFileError
      );
      return;
    }

    try {
      const processed = await stripExifAndCompressImage(file, 1024);
      setSelfie(processed);
      void trackCentralizedEvent({
        eventName: "selfie_upload_completed",
        featurePhase: "phase2",
        isDemo: isDemoMode,
      });
    } catch {
      setUploadError(t.tryOn.invalidFileError);
    }
  };

  const handleRemoveSelfie = () => {
    setSelfie(null);
    setResult(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleConsentToggle = (checked: boolean) => {
    setConsentAccepted(checked);
    if (checked) {
      void trackCentralizedEvent({
        eventName: "consent_accepted",
        featurePhase: "phase2",
        isDemo: isDemoMode,
      });
    }
  };

  const handleGoogleSignIn = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setAuthBusy(true);
    setAuthMessage(null);
    try {
      window.sessionStorage.setItem(SELECTED_STYLE_STORAGE_KEY, selectedStyle.id);
      window.sessionStorage.setItem("hairmatch_google_login_pending", "1");
    } catch {
      // Ignore storage errors
    }

    void trackCentralizedEvent({
      eventName: "try_on_button_clicked",
      featurePhase: "phase2",
      hairstyleId: selectedStyle.id,
      metadata: { auth_provider: "google_initiated" },
    });

    const nextPath = `/virtual-try-on?style=${encodeURIComponent(selectedStyle.slug)}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) {
      setAuthMessage(error.message);
      setAuthBusy(false);
    }
  };

  const handleAuthSubmit = async (mode: "signin" | "signup") => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setAuthBusy(true);
    setAuthMessage(null);
    try {
      try {
        window.sessionStorage.setItem(SELECTED_STYLE_STORAGE_KEY, selectedStyle.id);
      } catch {
        // Ignore storage errors
      }
      const nextPath = `/virtual-try-on?style=${encodeURIComponent(selectedStyle.slug)}`;
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          },
        });
        setAuthMessage(
          error
            ? error.message
            : "Verification email sent! Check your inbox and click the link to unlock your 1 free AI preview."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) {
          setAuthMessage(error.message);
        } else {
          await loadStatus();
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    await loadStatus();
  };

  const handleGenerate = async () => {
    if (!selfie || !consentAccepted || isGenerating) return;
    setGenError(null);
    setDeletedNotice(false);
    setIsGenerating(true);

    try {
      if (isDemoMode) {
        await new Promise((r) => setTimeout(r, 450));
        const demoPreview = await createDemoPreviewDataUrl(
          selfie.previewDataUrl,
          selectedStyle.name
        );
        setResult({
          requestId: `demo-${Date.now()}`,
          isDemo: true,
          reusedCache: false,
          hairstyleId: selectedStyle.id,
          hairstyleName: selectedStyle.name,
          originalUrl: selfie.previewDataUrl,
          previewUrl: demoPreview,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          remainingCredits: 1,
          providerName: "Demo Mode",
        });
        return;
      }

      trackEvent("ai_preview_started", {
        hairstyle_id: selectedStyle.id,
      });
      void trackCentralizedEvent({
        eventName: "ai_generation_requested",
        featurePhase: "phase2",
        hairstyleId: selectedStyle.id,
      });
      void trackCentralizedEvent({
        eventName: "ai_generation_started",
        featurePhase: "phase2",
        hairstyleId: selectedStyle.id,
      });

      const formData = new FormData();
      formData.append("hairstyleId", selectedStyle.id);
      formData.append("consentAccepted", "true");
      formData.append(
        "idempotencyKey",
        `${selectedStyle.id}-${selfie.sizeBytes}-${Date.now().toString(36).slice(0, 6)}`
      );
      formData.append("image", selfie.blob, "selfie.jpg");

      const res = await fetch("/api/ai-tryon/generate", {
        method: "POST",
        body: formData,
      });

      let data: Record<string, unknown> = {};
      try {
        data = (await res.json()) as Record<string, unknown>;
      } catch {
        data = {
          errorCode: "invalid_server_response",
          message: `Server returned status ${res.status}. Please try again.`,
        };
      }

      if (!res.ok) {
        const code = data.errorCode as string | undefined;
        if (code === "insufficient_credits") {
          void trackCentralizedEvent({
            eventName: "ai_generation_blocked_credits",
            featurePhase: "phase2",
            hairstyleId: selectedStyle.id,
          });
          setGenError(t.tryOn.creditsExhaustedMsg);
        } else if (code === "daily_limit_reached") {
          void trackCentralizedEvent({
            eventName: "ai_generation_blocked_daily_limit",
            featurePhase: "phase2",
            hairstyleId: selectedStyle.id,
          });
          setGenError(t.tryOn.budgetExhaustedMsg);
        } else if (code === "monthly_budget_exhausted" || code === "disabled") {
          void trackCentralizedEvent({
            eventName: "ai_generation_blocked_budget",
            featurePhase: "phase2",
            hairstyleId: selectedStyle.id,
          });
          setGenError(t.tryOn.budgetExhaustedMsg);
        } else {
          void trackCentralizedEvent({
            eventName: "ai_generation_failed",
            featurePhase: "phase2",
            hairstyleId: selectedStyle.id,
          });
          setGenError(
            typeof data.message === "string"
              ? data.message
              : "Could not generate preview."
          );
        }
        await loadStatus();
        return;
      }

      const typed = data as unknown as VirtualTryOnResult;
      setResult(typed);
      trackEvent("ai_preview_completed", {
        hairstyle_id: selectedStyle.id,
        reused_cache: Boolean(typed.reusedCache),
      });
      void trackCentralizedEvent({
        eventName: "ai_generation_succeeded",
        featurePhase: "phase2",
        hairstyleId: selectedStyle.id,
      });
      void trackCentralizedEvent({
        eventName: "preview_viewed",
        featurePhase: "phase2",
        hairstyleId: selectedStyle.id,
      });
      if (!typed.reusedCache) {
        void trackCentralizedEvent({
          eventName: "free_credit_consumed",
          featurePhase: "phase2",
          hairstyleId: selectedStyle.id,
        });
      }
      await loadStatus();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!result) return;
    const filename = `hairmatch-${selectedStyle.slug}-preview.jpg`;
    try {
      if (result.previewUrl.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = result.previewUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const res = await fetch(result.previewUrl);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }
    } catch {
      window.open(result.previewUrl, "_blank", "noopener,noreferrer");
    }

    void trackCentralizedEvent({
      eventName: "preview_downloaded",
      featurePhase: "phase2",
      hairstyleId: selectedStyle.id,
      isDemo: result.isDemo,
    });
  };

  const handleDeleteImages = async () => {
    if (!result) return;
    setIsDeleting(true);
    try {
      if (!result.isDemo) {
        await fetch("/api/ai-tryon/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId: result.requestId }),
        });
      }
      void trackCentralizedEvent({
        eventName: "images_deleted",
        featurePhase: "phase2",
        hairstyleId: selectedStyle.id,
        isDemo: result.isDemo,
      });
      setResult(null);
      handleRemoveSelfie();
      setDeletedNotice(true);
    } finally {
      setIsDeleting(false);
    }
  };

  const needsRealAuth =
    !isDemoMode &&
    status &&
    (!status.isAuthenticated || !status.isEmailVerified);

  const canGenerate =
    Boolean(selfie) &&
    consentAccepted &&
    !isGenerating &&
    !needsRealAuth &&
    !(status?.generationsDisabled && !isDemoMode);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-950 px-3.5 py-1 text-xs font-semibold text-gold-300">
          <Sparkles className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
          Beta Feature
        </span>
        <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl lg:text-5xl">
          {t.tryOn.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          {t.tryOn.subtitle}
        </p>
      </div>

      {/* Demo Mode Banner */}
      {isDemoMode && (
        <div
          data-testid="demo-mode-banner"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-gold-400/60 bg-gold-300/15 p-4 text-sm text-charcoal-950"
        >
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" aria-hidden="true" />
          <div>
            <p className="font-bold">{t.tryOn.demoBannerTitle}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-stone-700 sm:text-sm">
              {t.tryOn.demoBannerDesc}
            </p>
          </div>
        </div>
      )}

      {/* Credit Status / Auth Card when Supabase & AI are live */}
      {!isDemoMode && status && (
        <div className="mt-6 rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          {!status.isAuthenticated ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-center">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-bold text-charcoal-950">
                  <Lock className="h-4.5 w-4.5 text-gold-600" aria-hidden="true" />
                  {t.tryOn.signInTitle}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
                  {t.tryOn.signInDesc}
                </p>
              </div>
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleGoogleSignIn}
                  data-testid="google-signin-btn"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal-950 shadow-sm transition hover:border-gold-500 hover:bg-cream-50 disabled:opacity-50"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>{t.common.continueWithGoogle}</span>
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-cream-200" />
                  <span className="mx-3 shrink text-[11px] font-medium uppercase text-stone-400">
                    or email
                  </span>
                  <div className="flex-grow border-t border-cream-200" />
                </div>

                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder={t.tryOn.emailPlaceholder}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder={t.tryOn.passwordPlaceholder}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => handleAuthSubmit("signin")}
                    className="rounded-xl bg-charcoal-950 px-4 py-2 text-xs font-semibold text-cream-50 hover:bg-charcoal-800"
                  >
                    {t.tryOn.signInBtn}
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => handleAuthSubmit("signup")}
                    className="rounded-xl border border-cream-300 bg-white px-4 py-2 text-xs font-semibold text-charcoal-900 hover:border-gold-400"
                  >
                    {t.tryOn.signUpBtn}
                  </button>
                </div>
                {authMessage && (
                  <p className="text-xs font-medium text-gold-600">{authMessage}</p>
                )}
              </div>
            </div>
          ) : !status.isEmailVerified ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-amber-800">
              <p>{t.tryOn.verifyEmailNotice}</p>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg border border-cream-300 px-3 py-1.5 text-xs font-semibold text-charcoal-900"
              >
                {t.tryOn.signOutBtn}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal-950 text-gold-400">
                  <Coins className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-stone-500">
                    {t.tryOn.creditsLabel} ({status.userEmail})
                    {status.isAdmin && (
                      <span className="ml-2 rounded-full bg-gold-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-gold-700">
                        Admin ({status.dailyFreeLimit}/day)
                      </span>
                    )}
                  </p>
                  <p
                    data-testid="daily-credits-display"
                    className="text-lg font-bold text-charcoal-950"
                  >
                    {status.dailyFreeCredits} / {status.dailyFreeLimit} daily free
                    {status.paidCredits > 0 && ` + ${status.paidCredits} paid`}
                  </p>
                  <p
                    data-testid="next-reset-display"
                    className="text-[11px] text-stone-500"
                  >
                    Resets daily at 12:00 AM IST
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-xl border border-cream-300 px-3.5 py-2 text-xs font-semibold text-charcoal-900 hover:border-gold-400"
              >
                {t.tryOn.signOutBtn}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-6 lg:col-span-6">
          {/* Step 1: Select Hairstyle */}
          <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-charcoal-950">
              {t.tryOn.step1SelectStyle}
            </h2>
            <label htmlFor="tryon-style-select" className="sr-only">
              {t.tryOn.step1SelectStyle}
            </label>
            <select
              id="tryon-style-select"
              value={selectedStyleId}
              onChange={(e) => handleStyleSelect(e.target.value)}
              className="mt-4 w-full rounded-xl border border-cream-300 bg-cream-50 px-4 py-3 text-sm font-semibold text-charcoal-950 focus:border-gold-500 focus:outline-none"
            >
              {HAIRSTYLES.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.name} ({t.labels.hairLength[style.requiredHairLength]})
                </option>
              ))}
            </select>

            <div className="mt-4 flex items-center gap-4 rounded-2xl bg-cream-50 p-3.5 ring-1 ring-cream-200">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-charcoal-900">
                <HairstyleImage
                  hairstyle={selectedStyle}
                  sizes="64px"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-charcoal-950">
                  {selectedStyle.name}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                  {selectedStyle.description.en}
                </p>
              </div>
            </div>
          </section>

          {/* Step 2: Upload Photo */}
          <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-charcoal-950">
              {t.tryOn.step2UploadPhoto}
            </h2>

            <div className="mt-3 rounded-2xl bg-cream-50 p-4 ring-1 ring-cream-200">
              <p className="text-xs font-bold uppercase tracking-wider text-gold-600">
                {t.tryOn.uploadInstructionsTitle}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-stone-700">
                {t.tryOn.uploadInstructions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              data-testid="selfie-file-input"
              aria-label={t.tryOn.uploadDropzone}
              className="sr-only"
            />

            {!selfie ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                data-testid="upload-trigger-btn"
                className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-cream-300 bg-cream-50 px-4 py-8 text-center transition hover:border-gold-500 hover:bg-white"
              >
                <Upload className="h-7 w-7 text-gold-600" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-charcoal-950">
                  {t.tryOn.uploadDropzone}
                </span>
                <span className="mt-1 text-xs text-stone-500">
                  {t.tryOn.uploadLimits}
                </span>
              </button>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-2xl border border-cream-200 bg-charcoal-900">
                  <img
                    src={selfie.previewDataUrl}
                    alt="Uploaded selfie preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-900 hover:border-gold-400"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.tryOn.replacePhoto}
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveSelfie}
                    data-testid="remove-selfie-btn"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.tryOn.removePhoto}
                  </button>
                </div>
              </div>
            )}

            {uploadError && (
              <div
                role="alert"
                data-testid="upload-error"
                className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 ring-1 ring-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{uploadError}</span>
              </div>
            )}
          </section>

          {/* Step 3: Consent & Generate */}
          <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-charcoal-950">
              {t.tryOn.step3ConsentAndGenerate}
            </h2>

            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => handleConsentToggle(e.target.checked)}
                data-testid="tryon-consent-checkbox"
                className="mt-1 h-4 w-4 shrink-0 accent-gold-500"
              />
              <span className="text-xs leading-relaxed text-charcoal-900 sm:text-sm">
                {t.tryOn.consentStatement}
              </span>
            </label>

            <div className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-stone-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
              <p>{t.tryOn.privacySummary}</p>
            </div>

            {!isDemoMode &&
              status?.isAuthenticated &&
              status.isEmailVerified &&
              status.creditsBalance < 1 && (
                <div
                  data-testid="daily-limit-exhausted-banner"
                  className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 sm:text-sm"
                >
                  You have used your daily free AI allowance ({status.dailyFreeLimit}/day). It resets at 12:00 AM IST.
                </div>
              )}

            {genError && (
              <div
                role="alert"
                data-testid="generation-error"
                className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-800 ring-1 ring-red-200 sm:text-sm"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{genError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate}
              data-testid="generate-ai-btn"
              className={cn(
                "mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition",
                canGenerate
                  ? "bg-gold-500 text-charcoal-950 shadow-sm hover:bg-gold-400"
                  : "cursor-not-allowed bg-cream-200 text-stone-500"
              )}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.tryOn.generatingButton}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isDemoMode
                      ? t.tryOn.demoGenerateButton
                      : t.tryOn.generateButton}
                  </span>
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right Result Column */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
            {deletedNotice && (
              <div
                data-testid="deleted-notice"
                className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.tryOn.deletedMessage}</span>
              </div>
            )}

            {result ? (
              <div className="space-y-4">
                <div
                  data-testid="generation-success-banner"
                  className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 sm:text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {result.isDemo
                      ? "Demo preview ready."
                      : result.reusedCache
                        ? "Loaded your saved preview (no extra credit used)."
                        : `AI preview generated via ${result.providerName}. Remaining credits: ${result.remainingCredits}.`}
                  </span>
                </div>
                <ComparisonSlider
                  originalUrl={result.originalUrl}
                  previewUrl={result.previewUrl}
                  hairstyleName={result.hairstyleName}
                  originalLabel={t.tryOn.originalLabel}
                  aiPreviewLabel={t.tryOn.aiPreviewLabel}
                  downloadLabel={t.tryOn.downloadPreview}
                  deleteLabel={t.tryOn.deleteImages}
                  disclaimer={t.tryOn.disclaimer}
                  isDemo={result.isDemo}
                  onDownload={handleDownload}
                  onDelete={handleDeleteImages}
                  deleting={isDeleting}
                />
              </div>
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-cream-300 bg-cream-50 px-6 py-12 text-center">
                <Sparkles className="h-10 w-10 text-gold-500" aria-hidden="true" />
                <h3 className="font-display mt-4 text-xl font-bold text-charcoal-950">
                  {selectedStyle.name}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-stone-600">
                  Upload a front-facing selfie, accept the consent statement,
                  and click generate to compare your original photo with the
                  preview side by side.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Future Credit Packs (Coming Soon) */}
      <section className="mt-14 rounded-3xl border border-cream-200 bg-cream-100/70 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-950">
              {t.tryOn.creditPacksTitle}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {t.tryOn.creditPacksSubtitle}
            </p>
          </div>
          <span className="rounded-full border border-gold-400/50 bg-gold-300/20 px-3 py-1 text-xs font-semibold text-gold-600">
            {t.tryOn.creditPacksComingSoon}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {CREDIT_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-charcoal-950">
                  {pack.name}
                </h3>
                {pack.badge && (
                  <span className="rounded-full bg-charcoal-950 px-2.5 py-0.5 text-[11px] font-semibold text-gold-300">
                    {pack.badge}
                  </span>
                )}
              </div>
              <p className="mt-3 text-2xl font-bold text-charcoal-950">
                {pack.credits} Credits
              </p>
              <p className="mt-1 text-xs text-stone-500">
                {pack.priceInr !== null
                  ? `₹${pack.priceInr}`
                  : "Pricing announced after beta"}
              </p>
              <button
                type="button"
                disabled
                className="mt-4 w-full cursor-not-allowed rounded-xl border border-cream-200 bg-cream-50 py-2 text-xs font-semibold text-stone-500"
              >
                {t.tryOn.creditPacksComingSoon}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
