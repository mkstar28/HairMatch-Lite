"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Sparkles,
  XCircle,
} from "lucide-react";

interface ReferenceItem {
  slug: string;
  hairstyleId: string;
  name: string;
  description: string;
  status: "missing" | "pending" | "generating" | "succeeded" | "failed";
  imageUrl: string | null;
  modelUsed: string;
  errorMessage: string | null;
  updatedAt: string | null;
}

interface ReferenceListResponse {
  geminiConfigured: boolean;
  modelName: string;
  supabaseConfigured: boolean;
  databaseReady: boolean;
  databaseError: string | null;
  items: ReferenceItem[];
}

export function AdminReferenceImagesClient() {
  const [data, setData] = useState<ReferenceListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [bulkProgress, setBulkProgress] = useState<{
    running: boolean;
    done: number;
    total: number;
  }>({ running: false, done: 0, total: 0 });

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/reference-images", {
        cache: "no-store",
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not load reference image status.");
        return;
      }
      setData((await res.json()) as ReferenceListResponse);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const generateSingle = async (slug: string, forceRegenerate: boolean) => {
    if (!data?.geminiConfigured || !data?.supabaseConfigured) return;
    setActiveSlug(slug);
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((item) =>
              item.slug === slug
                ? { ...item, status: "generating", errorMessage: null }
                : item
            ),
          }
        : prev
    );

    try {
      const res = await fetch("/api/admin/reference-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_one",
          slug,
          forceRegenerate,
        }),
      });
      const json = await res.json().catch(() => ({}));
      const result = json.result as
        | {
            status: "succeeded" | "failed" | "skipped";
            imageUrl?: string;
            message?: string;
            errorCode?: string;
          }
        | undefined;

      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) => {
                if (item.slug !== slug) return item;
                if (!res.ok || result?.status === "failed") {
                  return {
                    ...item,
                    status: "failed",
                    errorMessage:
                      result?.message ||
                      json.message ||
                      "Generation failed.",
                  };
                }
                return {
                  ...item,
                  status: "succeeded",
                  imageUrl: result?.imageUrl || item.imageUrl,
                  errorMessage: null,
                  updatedAt: new Date().toISOString(),
                };
              }),
            }
          : prev
      );

      return result;
    } finally {
      setActiveSlug(null);
    }
  };

  const handleGenerateBulk = async (forceRegenerate = false) => {
    if (!data || bulkProgress.running) return;
    const targets = forceRegenerate
      ? data.items
      : data.items.filter((i) => i.status !== "succeeded" || !i.imageUrl);

    if (targets.length === 0) return;

    setBulkProgress({ running: true, done: 0, total: targets.length });
    let done = 0;

    for (const item of targets) {
      const result = await generateSingle(item.slug, forceRegenerate);
      done += 1;
      setBulkProgress({ running: true, done, total: targets.length });

      // Stop bulk run early on API key / billing / quota exhaustion
      if (
        result?.status === "failed" &&
        (result.errorCode === "gemini_auth_or_billing_error" ||
          result.errorCode === "gemini_quota_or_billing_exhausted" ||
          result.errorCode === "gemini_not_configured")
      ) {
        break;
      }
    }

    setBulkProgress((prev) => ({ ...prev, running: false }));
  };

  const succeededCount =
    data?.items.filter((i) => i.status === "succeeded").length ?? 0;
  const missingCount = (data?.items.length ?? 20) - succeededCount;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/ai-usage"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-charcoal-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Admin AI Usage
          </Link>
          <h1 className="font-display mt-2 text-3xl font-bold text-charcoal-950">
            Nano Banana Reference Image Generator
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Generate and store photorealistic men&apos;s hairstyle reference
            images in Supabase Storage using{" "}
            <code className="rounded bg-cream-100 px-1.5 py-0.5 text-xs">
              {data?.modelName || "gemini-3.1-flash-image"}
            </code>
            .
          </p>
        </div>

        {data && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={
                !data.geminiConfigured ||
                !data.supabaseConfigured ||
                !data.databaseReady ||
                bulkProgress.running ||
                missingCount === 0
              }
              onClick={() => handleGenerateBulk(false)}
              data-testid="bulk-generate-btn"
              className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-charcoal-950 shadow-sm transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {bulkProgress.running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>
                    Generating {bulkProgress.done} / {bulkProgress.total}…
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Generate Missing ({missingCount})</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <p className="mt-10 text-sm text-stone-500">
          Loading hairstyle reference status…
        </p>
      ) : error || !data ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          {error || "Unable to load data."}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Clear Configuration Warning (No Fake Mock Images) */}
          {(!data.geminiConfigured ||
            !data.supabaseConfigured ||
            !data.databaseReady) && (
            <div
              data-testid="gemini-config-warning"
              className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
            >
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-bold">Configuration Required</p>
                {!data.geminiConfigured && (
                  <p>
                    <code>GEMINI_API_KEY</code> is not configured on the server.
                    Add a valid Google Gemini API key with billing/image quota
                    enabled in <code>.env.local</code> and Vercel Environment
                    Variables.
                  </p>
                )}
                {!data.supabaseConfigured && (
                  <p>
                    Supabase admin credentials (
                    <code>SUPABASE_SERVICE_ROLE_KEY</code>) are missing.
                  </p>
                )}
                {data.supabaseConfigured && !data.databaseReady && data.databaseError && (
                  <p data-testid="database-readiness-error">
                    {data.databaseError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Progress Summary */}
          <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-charcoal-900 sm:text-sm">
              <span>
                Saved Reference Images: {succeededCount} / {data.items.length}
              </span>
              <span>
                {Math.round((succeededCount / data.items.length) * 100)}%
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-cream-100">
              <div
                className="h-full rounded-full bg-gold-500 transition-all duration-300"
                style={{
                  width: `${Math.round((succeededCount / data.items.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* 20 Hairstyles Grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.items.map((item) => {
              const isBusy =
                item.status === "generating" || activeSlug === item.slug;
              return (
                <div
                  key={item.slug}
                  className="flex flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm"
                >
                  <div className="relative aspect-[3/4] w-full bg-charcoal-900">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-4 text-center text-stone-400">
                        <ImagePlus className="h-8 w-8 text-gold-400/70" aria-hidden="true" />
                        <span className="mt-2 text-xs">Not generated yet</span>
                      </div>
                    )}

                    <span
                      className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${
                        item.status === "succeeded"
                          ? "bg-emerald-950/90 text-emerald-200"
                          : item.status === "failed"
                            ? "bg-red-950/90 text-red-200"
                            : item.status === "generating"
                              ? "bg-amber-950/90 text-amber-200"
                              : "bg-charcoal-950/85 text-cream-200"
                      }`}
                    >
                      {item.status === "succeeded" && (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      )}
                      {item.status === "failed" && (
                        <XCircle className="h-3 w-3" aria-hidden="true" />
                      )}
                      {item.status === "generating" && (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      )}
                      <span className="capitalize">{item.status}</span>
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h2 className="font-display text-base font-bold text-charcoal-950">
                      {item.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                      {item.description}
                    </p>

                    {item.errorMessage && (
                      <p className="mt-2 rounded-lg bg-red-50 p-2 text-[11px] text-red-700">
                        {item.errorMessage}
                      </p>
                    )}

                    <div className="mt-auto pt-3">
                      <button
                        type="button"
                        disabled={
                          !data.geminiConfigured ||
                          !data.supabaseConfigured ||
                          !data.databaseReady ||
                          isBusy ||
                          bulkProgress.running
                        }
                        onClick={() =>
                          generateSingle(item.slug, item.status === "succeeded")
                        }
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs font-semibold text-charcoal-950 transition hover:border-gold-500 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isBusy ? (
                          <>
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                            <span>Generating…</span>
                          </>
                        ) : item.status === "succeeded" ? (
                          <>
                            <RefreshCw
                              className="h-3.5 w-3.5 text-gold-600"
                              aria-hidden="true"
                            />
                            <span>Regenerate</span>
                          </>
                        ) : (
                          <>
                            <Sparkles
                              className="h-3.5 w-3.5 text-gold-600"
                              aria-hidden="true"
                            />
                            <span>Generate</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
