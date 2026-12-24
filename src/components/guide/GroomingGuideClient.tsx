"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Info } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { GROOMING_ARTICLES } from "@/data/grooming-guide";
import { cn } from "@/lib/utils";
import type { GroomingArticle } from "@/types/hairstyle";

type CategoryFilter = "all" | GroomingArticle["category"];

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: "All Topics",
  "face-shape": "Face Shape",
  "barber-tips": "Barber Tips",
  styling: "Styling",
  maintenance: "Maintenance",
  products: "Products",
};

export function GroomingGuideClient() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<CategoryFilter>("all");

  const visibleArticles =
    selected === "all"
      ? GROOMING_ARTICLES
      : GROOMING_ARTICLES.filter((a) => a.category === selected);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3.5 py-1 text-xs font-semibold text-gold-600 ring-1 ring-cream-200">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          12 Practical Guides
        </span>
        <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl lg:text-5xl">
          {t.guide.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          {t.guide.subtitle}
        </p>
      </div>

      {/* Category Pills */}
      <div
        role="tablist"
        aria-label="Filter grooming guide articles"
        className="mt-8 flex flex-wrap gap-2"
      >
        {(Object.keys(CATEGORY_LABELS) as CategoryFilter[]).map((cat) => {
          const active = selected === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(cat)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm",
                active
                  ? "bg-charcoal-950 text-gold-300"
                  : "border border-cream-300 bg-white text-charcoal-800 hover:border-gold-400"
              )}
            >
              {cat === "all" ? t.guide.allCategories : CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {/* Articles Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {visibleArticles.map((article) => (
          <article
            key={article.id}
            id={article.slug}
            className="scroll-mt-24 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="rounded-full bg-cream-100 px-3 py-1 text-charcoal-800">
                {CATEGORY_LABELS[article.category]}
              </span>
              <span className="text-gold-600">{article.readTime}</span>
            </div>

            <h2 className="font-display mt-4 text-2xl font-bold text-charcoal-950">
              {article.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              {article.summary}
            </p>

            {/* Quick Takeaways */}
            <div className="mt-5 rounded-2xl bg-cream-50 p-4 ring-1 ring-cream-200">
              <p className="text-xs font-bold uppercase tracking-wider text-gold-600">
                Key Takeaways
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-charcoal-800">
                {article.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="mt-5 space-y-3 text-sm leading-relaxed text-stone-700">
              {article.content.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* Non-Medical Disclaimer & CTA */}
      <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-cream-200 bg-cream-100/80 p-6 sm:p-8 md:flex-row md:items-center">
        <div className="flex max-w-2xl items-start gap-3 text-xs leading-relaxed text-stone-700 sm:text-sm">
          <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-600" aria-hidden="true" />
          <p>{t.guide.disclaimer}</p>
        </div>
        <Link
          href="/quiz"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-charcoal-950 px-5 py-3 text-sm font-semibold text-cream-50 transition hover:bg-charcoal-800"
        >
          <span>{t.common.findMyHairstyle}</span>
          <ArrowRight className="h-4 w-4 text-gold-400" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
