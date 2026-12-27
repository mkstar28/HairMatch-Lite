"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  Ruler,
  Scissors,
  Sparkles,
} from "lucide-react";
import { HairstyleImage } from "@/components/hairstyles/HairstyleImage";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { trackEvent } from "@/features/analytics/analytics";
import { trackCentralizedEvent } from "@/features/analytics/centralized";
import { cn, getLocalizedText } from "@/lib/utils";
import type { Hairstyle } from "@/types/hairstyle";

interface HairstyleCardProps {
  hairstyle: Hairstyle;
  priority?: boolean;
  score?: number;
  requiresGrowingOut?: boolean;
  explanation?: string;
  showExtendedDetails?: boolean;
}

export function HairstyleCard({
  hairstyle,
  priority = false,
  score,
  requiresGrowingOut,
  explanation,
  showExtendedDetails = false,
}: HairstyleCardProps) {
  const { locale, t } = useLanguage();
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(hairstyle.id);
  const [expanded, setExpanded] = useState(showExtendedDetails);

  const visibleFaces = hairstyle.suitableFaceShapes.slice(0, 3);
  const extraFaces = hairstyle.suitableFaceShapes.length - visibleFaces.length;

  const handleCardSelect = () => {
    trackEvent("hairstyle_selected", {
      hairstyle_id: hairstyle.id,
      source: "hairstyle_card",
    });
    void trackCentralizedEvent({
      eventName: "hairstyle_viewed",
      featurePhase: "phase1",
      hairstyleId: hairstyle.id,
      metadata: { source: "hairstyle_card" },
    });
  };

  const handleTryWithAiClick = () => {
    void trackCentralizedEvent({
      eventName: "try_on_button_clicked",
      featurePhase: "phase1",
      hairstyleId: hairstyle.id,
      metadata: { source: "hairstyle_card" },
    });
  };

  return (
    <article
      data-testid={`hairstyle-card-${hairstyle.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-gold-400/70 hover:shadow-lg"
    >
      {/* Portrait Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-charcoal-900">
        <Link
          href={`/hairstyles/${hairstyle.slug}`}
          onClick={handleCardSelect}
          className="block h-full w-full"
        >
          <HairstyleImage
            hairstyle={hairstyle}
            priority={priority}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top Badges */}
        {typeof score === "number" && (
          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
            <span className="inline-flex items-center rounded-full bg-charcoal-950/90 px-3 py-1 text-xs font-semibold text-gold-300 backdrop-blur-sm">
              {score}% {t.quiz.scoreLabel}
            </span>
            {requiresGrowingOut ? (
              <span className="inline-flex items-center rounded-full bg-amber-950/90 px-2.5 py-0.5 text-[11px] font-medium text-amber-200 backdrop-blur-sm">
                {t.quiz.growOutBadge}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-emerald-950/90 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200 backdrop-blur-sm">
                {t.quiz.readyNowBadge}
              </span>
            )}
          </div>
        )}

        {/* Favorite Button */}
        <button
          type="button"
          onClick={() => toggleFavorite(hairstyle.id)}
          aria-pressed={saved}
          aria-label={
            saved
              ? `${t.common.saved}: ${hairstyle.name}`
              : `${t.common.save}: ${hairstyle.name}`
          }
          data-testid={`favorite-btn-${hairstyle.slug}`}
          className={cn(
            "absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition",
            saved
              ? "border-gold-400 bg-gold-500 text-charcoal-950 shadow-md"
              : "border-white/25 bg-charcoal-950/65 text-cream-50 hover:border-gold-400 hover:bg-charcoal-900"
          )}
        >
          <Heart
            className={cn("h-4.5 w-4.5", saved ? "fill-charcoal-950" : "")}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-bold leading-snug text-charcoal-950">
            <Link
              href={`/hairstyles/${hairstyle.slug}`}
              onClick={handleCardSelect}
              className="transition-colors hover:text-gold-600"
            >
              {hairstyle.name}
            </Link>
          </h3>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
              hairstyle.maintenanceLevel === "low"
                ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                : hairstyle.maintenanceLevel === "medium"
                  ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                  : "bg-stone-100 text-stone-700 ring-1 ring-stone-200"
            )}
          >
            {t.labels.maintenance[hairstyle.maintenanceLevel]}
          </span>
        </div>

        {/* Face Shape & Hair Type Tags */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {visibleFaces.map((shape) => (
            <span
              key={shape}
              className="rounded-md bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-charcoal-800"
            >
              {t.labels.faceShape[shape]}
            </span>
          ))}
          {extraFaces > 0 && (
            <span className="rounded-md bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
              +{extraFaces}
            </span>
          )}
        </div>

        {/* Short Description */}
        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
          {getLocalizedText(hairstyle.description, locale)}
        </p>

        {/* Quick Specs */}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-stone-600">
          <span className="inline-flex items-center gap-1">
            <Ruler className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            {t.labels.hairLength[hairstyle.requiredHairLength]}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            {hairstyle.dailyStylingTime}
          </span>
          <span className="text-[11px] text-stone-500">
            {hairstyle.suitableHairTypes
              .slice(0, 2)
              .map((ht) => t.labels.hairType[ht])
              .join(" / ")}
          </span>
        </div>

        {/* Expandable "Why this suits you" + Barber Instructions + Styling Tips */}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:text-gold-500"
          >
            <span>{t.common.whySuitsYou}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {expanded && (
            <div className="mt-2 space-y-2 rounded-xl bg-cream-50 p-3 text-xs leading-relaxed text-charcoal-800 ring-1 ring-cream-200">
              {explanation && <p className="font-medium">{explanation}</p>}
              <div>
                <p className="flex items-center gap-1 font-semibold text-charcoal-950">
                  <Scissors className="h-3 w-3 text-gold-600" aria-hidden="true" />
                  {t.common.barberInstructionsShort}
                </p>
                <p className="mt-0.5 text-stone-600">
                  {hairstyle.barberInstructions}
                </p>
              </div>
              {hairstyle.stylingSteps[0] && (
                <div>
                  <p className="font-semibold text-charcoal-950">
                    {t.common.stylingTipsShort}
                  </p>
                  <p className="mt-0.5 text-stone-600">
                    {hairstyle.stylingSteps[0]}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* CTA Footer: Prominent AI Try-On + View Details */}
        <div className="mt-auto space-y-2 pt-4">
          <Link
            href={`/virtual-try-on?style=${hairstyle.slug}`}
            onClick={handleTryWithAiClick}
            data-testid={`try-ai-btn-${hairstyle.slug}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-charcoal-950 shadow-sm transition hover:bg-gold-400"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.common.tryWithAi}</span>
          </Link>
          <Link
            href={`/hairstyles/${hairstyle.slug}`}
            onClick={handleCardSelect}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cream-300 bg-white px-4 py-2 text-xs font-semibold text-charcoal-900 transition hover:border-charcoal-950 hover:bg-cream-50"
          >
            <span>{t.common.viewDetails}</span>
            <ArrowRight className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
