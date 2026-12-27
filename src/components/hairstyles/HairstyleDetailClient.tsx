"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Heart,
  Ruler,
  Scissors,
  Sparkles,
} from "lucide-react";
import { HairstyleCard } from "@/components/hairstyles/HairstyleCard";
import { MultiAngleGallery } from "@/components/hairstyles/MultiAngleGallery";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { trackEvent } from "@/features/analytics/analytics";
import { trackCentralizedEvent } from "@/features/analytics/centralized";
import { cn, getLocalizedText } from "@/lib/utils";
import type { Hairstyle } from "@/types/hairstyle";

interface HairstyleDetailClientProps {
  hairstyle: Hairstyle;
  related: Hairstyle[];
}

export function HairstyleDetailClient({
  hairstyle,
  related,
}: HairstyleDetailClientProps) {
  const { locale, t } = useLanguage();
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(hairstyle.id);

  const [copyState, setCopyState] = useState<"idle" | "copied" | "fallback">(
    "idle"
  );

  useEffect(() => {
    let referrerHost = "direct";
    try {
      if (document.referrer) {
        referrerHost = new URL(document.referrer).hostname || "direct";
      }
    } catch {
      referrerHost = "direct";
    }

    trackEvent("hairstyle_viewed", {
      hairstyle_id: hairstyle.id,
      maintenance_level: hairstyle.maintenanceLevel,
    });
    trackEvent("hairstyle_page_view", {
      hairstyle_id: hairstyle.id,
      maintenance_level: hairstyle.maintenanceLevel,
    });
    void trackCentralizedEvent({
      eventName: "hairstyle_viewed",
      featurePhase: "phase1",
      hairstyleId: hairstyle.id,
      metadata: {
        referrer_host: referrerHost,
        is_google_organic: referrerHost.includes("google."),
      },
      dedupeKey: `detail_${hairstyle.id}`,
    });
  }, [hairstyle.id, hairstyle.maintenanceLevel]);

  const handleCopyBarberInstructions = async () => {
    const textToCopy = `${hairstyle.name} — Barber Instructions:\n${hairstyle.barberInstructions}`;

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(textToCopy);
        setCopyState("copied");
        setTimeout(() => setCopyState("idle"), 2800);
        return;
      } catch {
        // Fall through to selectable fallback UI
      }
    }

    setCopyState("fallback");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-stone-500 sm:text-sm">
        <Link href="/" className="transition hover:text-charcoal-950">
          {t.detail.breadcrumbHome}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/hairstyles" className="transition hover:text-charcoal-950">
          {t.detail.breadcrumbCatalog}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span aria-current="page" className="font-medium text-charcoal-950">
          {hairstyle.name}
        </span>
      </nav>

      {/* Main Split Section */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Multi-Angle Gallery Column */}
        <div className="lg:col-span-5">
          <MultiAngleGallery hairstyle={hairstyle} />
          <p className="mt-3 text-xs text-stone-500">
            <span className="font-medium">{t.detail.imageSourceLabel}</span>{" "}
            {hairstyle.imageSource.provider} — {hairstyle.imageSource.license}
          </p>
          <Link
            href={`/virtual-try-on?style=${hairstyle.slug}`}
            onClick={() => {
              void trackCentralizedEvent({
                eventName: "try_on_button_clicked",
                featurePhase: "phase1",
                hairstyleId: hairstyle.id,
                metadata: { source: "detail_page" },
              });
            }}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-charcoal-950 shadow-sm transition hover:bg-gold-400"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{t.common.tryWithAi}</span>
          </Link>
        </div>

        {/* Details Column */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap gap-2">
                {hairstyle.styleCategories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-charcoal-800"
                  >
                    {t.labels.category[cat]}
                  </span>
                ))}
              </div>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl lg:text-5xl">
                {hairstyle.name}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => toggleFavorite(hairstyle.id)}
              aria-pressed={saved}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition",
                saved
                  ? "border-gold-500 bg-gold-500 text-charcoal-950"
                  : "border-cream-300 bg-white text-charcoal-900 hover:border-gold-400"
              )}
            >
              <Heart
                className={cn("h-4 w-4", saved ? "fill-charcoal-950" : "text-gold-600")}
                aria-hidden="true"
              />
              <span>{saved ? t.common.saved : t.common.save}</span>
            </button>
          </div>

          <p className="mt-5 text-base leading-relaxed text-stone-600">
            {getLocalizedText(hairstyle.description, locale)}
          </p>

          {/* Key Specs Grid */}
          <dl className="mt-7 grid grid-cols-1 gap-4 rounded-2xl border border-cream-200 bg-white p-5 shadow-sm sm:grid-cols-3">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <Ruler className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
                {t.common.requiredLength}
              </dt>
              <dd className="mt-1 text-sm font-bold text-charcoal-950">
                {t.labels.hairLength[hairstyle.requiredHairLength]}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <Scissors className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
                {t.common.maintenance}
              </dt>
              <dd className="mt-1 text-sm font-bold text-charcoal-950">
                {t.labels.maintenance[hairstyle.maintenanceLevel]}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <Clock className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
                {t.common.dailyStyling}
              </dt>
              <dd className="mt-1 text-sm font-bold text-charcoal-950">
                {hairstyle.dailyStylingTime}
              </dd>
            </div>
          </dl>

          {/* Face Shapes & Hair Types */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-cream-200 bg-white p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {t.common.faceShapes}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {hairstyle.suitableFaceShapes.map((shape) => (
                  <Link
                    key={shape}
                    href={`/hairstyles?faceShape=${shape}`}
                    className="rounded-lg bg-cream-100 px-3 py-1 text-xs font-semibold text-charcoal-900 transition hover:bg-charcoal-950 hover:text-gold-300"
                  >
                    {t.labels.faceShape[shape]}
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-cream-200 bg-white p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {t.common.hairTypes}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {hairstyle.suitableHairTypes.map((type) => (
                  <Link
                    key={type}
                    href={`/hairstyles?hairType=${type}`}
                    className="rounded-lg bg-cream-100 px-3 py-1 text-xs font-semibold text-charcoal-900 transition hover:bg-charcoal-950 hover:text-gold-300"
                  >
                    {t.labels.hairType[type]}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* What to Tell Your Barber */}
          <section className="mt-6 rounded-2xl border border-gold-400/50 bg-charcoal-950 p-6 text-cream-50 shadow-md">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <h2 className="font-display text-xl font-bold text-cream-50">
                  {t.detail.barberInstructionsTitle}
                </h2>
                <p className="mt-1 text-xs text-stone-400">
                  {t.detail.barberInstructionsHint}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyBarberInstructions}
                data-testid="copy-barber-btn"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 py-2 text-xs font-semibold text-charcoal-950 transition hover:bg-gold-400"
              >
                {copyState === "copied" ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.common.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.common.copyBarberInstructions}</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-cream-100">
              {hairstyle.barberInstructions}
            </p>
            {copyState === "fallback" && (
              <div className="mt-4">
                <label
                  htmlFor="barber-copy-fallback"
                  className="mb-1.5 block text-xs font-medium text-gold-300"
                >
                  {t.common.copyFallbackLabel}
                </label>
                <textarea
                  id="barber-copy-fallback"
                  readOnly
                  rows={3}
                  onFocus={(e) => e.currentTarget.select()}
                  value={`${hairstyle.name} — Barber Instructions:\n${hairstyle.barberInstructions}`}
                  className="w-full rounded-xl border border-charcoal-700 bg-charcoal-900 p-3 text-xs text-cream-100 focus:border-gold-400 focus:outline-none"
                />
              </div>
            )}
          </section>

          {/* Recommended Products */}
          <section className="mt-6 rounded-2xl border border-cream-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-charcoal-950">
              <Sparkles className="h-4.5 w-4.5 text-gold-600" aria-hidden="true" />
              {t.detail.recommendedProducts}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {hairstyle.recommendedProducts.map((product) => (
                <li
                  key={product}
                  className="rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2 text-sm font-medium text-charcoal-900"
                >
                  {product}
                </li>
              ))}
            </ul>
          </section>

          {/* Step-by-Step Styling */}
          <section className="mt-6 rounded-2xl border border-cream-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-charcoal-950">
              {t.detail.stylingSteps}
            </h2>
            <ol className="mt-4 space-y-3">
              {hairstyle.stylingSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-sm text-stone-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-charcoal-950 text-xs font-bold text-gold-300">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-8">
            <Link
              href="/hairstyles"
              className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal-950 transition hover:text-gold-600"
            >
              <ArrowLeft className="h-4 w-4 text-gold-600" aria-hidden="true" />
              <span>{t.detail.backToCatalog}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Related Hairstyles */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-cream-200 pt-12">
          <h2 className="font-display text-2xl font-bold text-charcoal-950 sm:text-3xl">
            {t.detail.relatedTitle}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((style) => (
              <HairstyleCard key={style.id} hairstyle={style} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
