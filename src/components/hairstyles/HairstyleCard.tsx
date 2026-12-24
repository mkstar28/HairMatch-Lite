"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Heart, Ruler } from "lucide-react";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { cn } from "@/lib/utils";
import type { Hairstyle } from "@/types/hairstyle";

interface HairstyleCardProps {
  hairstyle: Hairstyle;
  priority?: boolean;
  score?: number;
  requiresGrowingOut?: boolean;
  explanation?: string;
}

export function HairstyleCard({
  hairstyle,
  priority = false,
  score,
  requiresGrowingOut,
  explanation,
}: HairstyleCardProps) {
  const { t } = useLanguage();
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(hairstyle.id);

  const visibleFaces = hairstyle.suitableFaceShapes.slice(0, 3);
  const extraFaces = hairstyle.suitableFaceShapes.length - visibleFaces.length;

  return (
    <article
      data-testid={`hairstyle-card-${hairstyle.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-gold-400/70 hover:shadow-lg"
    >
      {/* Portrait Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-charcoal-900">
        <Link href={`/hairstyles/${hairstyle.slug}`} className="block h-full w-full">
          <Image
            src={hairstyle.imagePath}
            alt={hairstyle.imageAlt}
            fill
            priority={priority}
            unoptimized={hairstyle.imagePath.endsWith(".svg")}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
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
          aria-label={saved ? `${t.common.saved}: ${hairstyle.name}` : `${t.common.save}: ${hairstyle.name}`}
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

        {/* Face Shape Tags */}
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

        {explanation && (
          <p className="mt-3 rounded-xl bg-cream-50 p-3 text-xs leading-relaxed text-charcoal-800 ring-1 ring-cream-200">
            {explanation}
          </p>
        )}

        {/* Quick Specs */}
        <div className="mt-3 flex items-center gap-4 text-xs text-stone-600">
          <span className="inline-flex items-center gap-1">
            <Ruler className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            {t.labels.hairLength[hairstyle.requiredHairLength]}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            {hairstyle.dailyStylingTime}
          </span>
        </div>

        {/* CTA Footer */}
        <div className="mt-auto pt-4">
          <Link
            href={`/hairstyles/${hairstyle.slug}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-charcoal-950 px-4 py-2.5 text-sm font-medium text-cream-50 transition hover:bg-charcoal-800"
          >
            <span>{t.common.viewDetails}</span>
            <ArrowRight className="h-4 w-4 text-gold-400" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
