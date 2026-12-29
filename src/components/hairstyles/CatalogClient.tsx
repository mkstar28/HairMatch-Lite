"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { HairstyleCard } from "@/components/hairstyles/HairstyleCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HAIRSTYLES } from "@/data/hairstyles";
import { HAIRSTYLE_COLLECTIONS } from "@/data/hairstyles/collections";
import { trackEvent } from "@/features/analytics/analytics";
import {
  filterHairstyles,
  filtersToSearchParams,
  hasActiveFilters,
  parseFiltersFromParams,
} from "@/lib/filter-hairstyles";
import type {
  FaceShape,
  HairLength,
  HairType,
  HairstyleFilters,
  MaintenanceLevel,
  StyleCategory,
} from "@/types/hairstyle";

const FACE_SHAPES: FaceShape[] = [
  "oval",
  "round",
  "square",
  "oblong",
  "heart",
  "diamond",
];
const HAIR_TYPES: HairType[] = ["straight", "wavy", "curly", "coily"];
const HAIR_LENGTHS: HairLength[] = ["short", "medium", "long"];
const MAINTENANCE_LEVELS: MaintenanceLevel[] = ["low", "medium", "high"];
const CATEGORIES: StyleCategory[] = [
  "classic",
  "modern",
  "trendy",
  "professional",
];

export function CatalogClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const [filters, setFilters] = useState<HairstyleFilters>(() =>
    parseFiltersFromParams(searchParams)
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const searchAnalyticsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync if user navigates via external link (e.g. face-shape card on homepage)
  useEffect(() => {
    const next = parseFiltersFromParams(searchParams);
    setFilters(next);
  }, [searchParams]);

  const filteredStyles = useMemo(
    () => filterHairstyles(HAIRSTYLES, filters),
    [filters]
  );

  const updateUrl = (next: HairstyleFilters) => {
    const params = filtersToSearchParams(next);
    const qs = params.toString();
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    }
  };

  const handleFilterChange = <K extends keyof HairstyleFilters>(
    key: K,
    value: HairstyleFilters[K]
  ) => {
    const next: HairstyleFilters = { ...filters, [key]: value };
    setFilters(next);
    updateUrl(next);

    if (key !== "query" && value) {
      trackEvent("catalog_filter_used", {
        filter_type: key,
        filter_value: String(value),
      });
    }
  };

  const handleSearchChange = (value: string) => {
    const next: HairstyleFilters = { ...filters, query: value };
    setFilters(next);
    updateUrl(next);

    if (searchAnalyticsTimer.current) {
      clearTimeout(searchAnalyticsTimer.current);
    }
    searchAnalyticsTimer.current = setTimeout(() => {
      const resultCount = filterHairstyles(HAIRSTYLES, next).length;
      trackEvent("catalog_search", {
        result_count: resultCount,
        has_query: Boolean(value.trim()),
      });
    }, 600);
  };

  const handleClearAll = () => {
    const cleared: HairstyleFilters = {
      query: "",
      faceShape: "",
      hairType: "",
      hairLength: "",
      maintenance: "",
      category: "",
    };
    setFilters(cleared);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", pathname);
    }
  };

  const active = hasActiveFilters(filters);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Header */}
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl lg:text-5xl">
          {t.catalog.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          {t.catalog.subtitle}
        </p>
      </div>

      {/* Search + Mobile Filter Toggle */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <label htmlFor="catalog-search" className="sr-only">
            {t.catalog.searchLabel}
          </label>
          <input
            id="catalog-search"
            type="search"
            value={filters.query ?? ""}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            className="w-full rounded-xl border border-cream-300 bg-white py-3 pl-11 pr-4 text-sm text-charcoal-950 shadow-sm placeholder:text-stone-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
          />
        </div>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          aria-expanded={mobileFiltersOpen}
          aria-controls="catalog-filter-panel"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-3 text-sm font-semibold text-charcoal-900 shadow-sm transition hover:border-gold-400 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 text-gold-600" aria-hidden="true" />
          <span>
            {mobileFiltersOpen ? t.catalog.hideFilters : t.catalog.showFilters}
          </span>
        </button>

        {active && (
          <button
            type="button"
            onClick={handleClearAll}
            data-testid="clear-filters-btn"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gold-500/40 bg-gold-300/15 px-4 py-3 text-sm font-semibold text-gold-600 transition hover:bg-gold-300/25"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t.common.clearAll}</span>
          </button>
        )}
      </div>

      {/* Filters Panel */}
      <div
        id="catalog-filter-panel"
        className={`mt-5 rounded-2xl border border-cream-200 bg-white p-5 shadow-sm ${
          mobileFiltersOpen ? "block" : "hidden lg:block"
        }`}
      >
        <div className="mb-3 flex items-center justify-between lg:mb-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-charcoal-950">
            <SlidersHorizontal className="h-4 w-4 text-gold-600" aria-hidden="true" />
            {t.catalog.filtersTitle}
          </h2>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="rounded-lg p-1 text-stone-500 hover:bg-cream-100 lg:hidden"
            aria-label={t.catalog.hideFilters}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Face Shape */}
          <div>
            <label
              htmlFor="filter-face-shape"
              className="mb-1.5 block text-xs font-semibold text-stone-600"
            >
              {t.common.faceShapes}
            </label>
            <select
              id="filter-face-shape"
              value={filters.faceShape ?? ""}
              onChange={(e) =>
                handleFilterChange("faceShape", e.target.value as FaceShape | "")
              }
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2.5 text-sm text-charcoal-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
            >
              <option value="">{t.catalog.allOptions}</option>
              {FACE_SHAPES.map((shape) => (
                <option key={shape} value={shape}>
                  {t.labels.faceShape[shape]}
                </option>
              ))}
            </select>
          </div>

          {/* Hair Type */}
          <div>
            <label
              htmlFor="filter-hair-type"
              className="mb-1.5 block text-xs font-semibold text-stone-600"
            >
              {t.common.hairTypes}
            </label>
            <select
              id="filter-hair-type"
              value={filters.hairType ?? ""}
              onChange={(e) =>
                handleFilterChange("hairType", e.target.value as HairType | "")
              }
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2.5 text-sm text-charcoal-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
            >
              <option value="">{t.catalog.allOptions}</option>
              {HAIR_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t.labels.hairType[type]}
                </option>
              ))}
            </select>
          </div>

          {/* Hair Length */}
          <div>
            <label
              htmlFor="filter-hair-length"
              className="mb-1.5 block text-xs font-semibold text-stone-600"
            >
              {t.common.requiredLength}
            </label>
            <select
              id="filter-hair-length"
              value={filters.hairLength ?? ""}
              onChange={(e) =>
                handleFilterChange(
                  "hairLength",
                  e.target.value as HairLength | ""
                )
              }
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2.5 text-sm text-charcoal-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
            >
              <option value="">{t.catalog.allOptions}</option>
              {HAIR_LENGTHS.map((len) => (
                <option key={len} value={len}>
                  {t.labels.hairLength[len]}
                </option>
              ))}
            </select>
          </div>

          {/* Maintenance */}
          <div>
            <label
              htmlFor="filter-maintenance"
              className="mb-1.5 block text-xs font-semibold text-stone-600"
            >
              {t.common.maintenance}
            </label>
            <select
              id="filter-maintenance"
              value={filters.maintenance ?? ""}
              onChange={(e) =>
                handleFilterChange(
                  "maintenance",
                  e.target.value as MaintenanceLevel | ""
                )
              }
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2.5 text-sm text-charcoal-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
            >
              <option value="">{t.catalog.allOptions}</option>
              {MAINTENANCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {t.labels.maintenance[lvl]}
                </option>
              ))}
            </select>
          </div>

          {/* Style Category */}
          <div>
            <label
              htmlFor="filter-category"
              className="mb-1.5 block text-xs font-semibold text-stone-600"
            >
              {t.common.styleCategories}
            </label>
            <select
              id="filter-category"
              value={filters.category ?? ""}
              onChange={(e) =>
                handleFilterChange(
                  "category",
                  e.target.value as StyleCategory | ""
                )
              }
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2.5 text-sm text-charcoal-950 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
            >
              <option value="">{t.catalog.allOptions}</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.labels.category[cat]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between">
        <p
          data-testid="catalog-results-count"
          aria-live="polite"
          className="text-sm font-medium text-stone-600"
        >
          <span className="font-bold text-charcoal-950">
            {filteredStyles.length}
          </span>{" "}
          {t.common.resultsSuffix}
        </p>
      </div>

      {/* Results Grid / Empty State */}
      {filteredStyles.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredStyles.map((style, index) => (
            <HairstyleCard
              key={style.id}
              hairstyle={style}
              priority={index < 4}
            />
          ))}
        </div>
      ) : (
        <div
          data-testid="catalog-empty-state"
          className="mt-10 rounded-3xl border border-cream-200 bg-white px-6 py-16 text-center shadow-sm"
        >
          <Search className="mx-auto h-10 w-10 text-stone-400" aria-hidden="true" />
          <h2 className="font-display mt-4 text-2xl font-bold text-charcoal-950">
            {t.catalog.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            {t.catalog.emptyDesc}
          </p>
          <button
            type="button"
            onClick={handleClearAll}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-charcoal-950 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-charcoal-800"
          >
            <RotateCcw className="h-4 w-4 text-gold-400" aria-hidden="true" />
            <span>{t.catalog.clearFiltersCta}</span>
          </button>
        </div>
      )}

      <section
        aria-label="Curated men's hairstyle guides"
        className="mt-14 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="font-display text-xl font-bold text-charcoal-950">
          Curated Men&apos;s Hairstyle Guides
        </h2>
        <p className="mt-1.5 text-sm text-stone-600">
          Browse haircuts by length, curl pattern, or face shape, or preview any
          cut on your photo with AI.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {HAIRSTYLE_COLLECTIONS.map((col) => (
            <Link
              key={col.slug}
              href={`/hairstyles/${col.slug}`}
              className="rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2 text-xs font-semibold text-charcoal-900 transition hover:border-gold-400 hover:bg-gold-50 sm:text-sm"
            >
              {col.title}
            </Link>
          ))}
          <Link
            href="/quiz"
            className="rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2 text-xs font-semibold text-charcoal-900 transition hover:border-gold-400 hover:bg-gold-50 sm:text-sm"
          >
            Face Shape Haircut Quiz
          </Link>
          <Link
            href="/virtual-try-on"
            className="rounded-xl border border-gold-300 bg-gold-50 px-3.5 py-2 text-xs font-semibold text-charcoal-950 transition hover:bg-gold-100 sm:text-sm"
          >
            AI Hairstyle Try-On
          </Link>
        </div>
      </section>
    </div>
  );
}
