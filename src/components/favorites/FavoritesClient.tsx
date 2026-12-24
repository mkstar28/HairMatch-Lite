"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart, Info, Trash2 } from "lucide-react";
import { HairstyleCard } from "@/components/hairstyles/HairstyleCard";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HAIRSTYLES } from "@/data/hairstyles";

export function FavoritesClient() {
  const { t } = useLanguage();
  const { favoriteIds, isHydrated, clearFavorites } = useFavorites();

  const savedStyles = HAIRSTYLES.filter((style) =>
    favoriteIds.includes(style.id)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
            {t.favorites.title}
          </h1>
          <p className="mt-2 text-sm text-stone-600 sm:text-base">
            {t.favorites.subtitle}
          </p>
        </div>

        {isHydrated && savedStyles.length > 0 && (
          <button
            type="button"
            onClick={clearFavorites}
            data-testid="clear-favorites-btn"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal-900 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.favorites.clearAllBtn}</span>
          </button>
        )}
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-cream-200 bg-cream-100/80 p-4 text-xs leading-relaxed text-stone-700 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
        <p>{t.favorites.localNotice}</p>
      </div>

      {!isHydrated ? (
        <p className="mt-10 text-sm text-stone-500">{t.common.loading}</p>
      ) : savedStyles.length > 0 ? (
        <>
          <p className="mt-6 text-sm font-medium text-stone-600">
            <span className="font-bold text-charcoal-950">
              {savedStyles.length}
            </span>{" "}
            {t.favorites.savedCountLabel}
          </p>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savedStyles.map((style) => (
              <HairstyleCard key={style.id} hairstyle={style} />
            ))}
          </div>
        </>
      ) : (
        <div
          data-testid="favorites-empty-state"
          className="mt-10 rounded-3xl border border-cream-200 bg-white px-6 py-20 text-center shadow-sm"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-100 text-gold-600">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="font-display mt-5 text-2xl font-bold text-charcoal-950">
            {t.favorites.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            {t.favorites.emptyDesc}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/hairstyles"
              className="inline-flex items-center gap-2 rounded-xl bg-charcoal-950 px-5 py-3 text-sm font-semibold text-cream-50 transition hover:bg-charcoal-800"
            >
              <span>{t.common.exploreHairstyles}</span>
              <ArrowRight className="h-4 w-4 text-gold-400" aria-hidden="true" />
            </Link>
            <Link
              href="/quiz"
              className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-5 py-3 text-sm font-semibold text-charcoal-900 transition hover:border-gold-400"
            >
              <span>{t.common.findMyHairstyle}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
