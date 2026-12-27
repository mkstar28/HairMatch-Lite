"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Info, RotateCcw } from "lucide-react";
import { HairstyleCard } from "@/components/hairstyles/HairstyleCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HAIRSTYLES } from "@/data/hairstyles";
import { generateRecommendations } from "@/features/recommendations/engine";
import type {
  HairLength,
  HairType,
  MaintenanceLevel,
  QuizAnswers,
  QuizFaceShape,
  StyleCategory,
} from "@/types/hairstyle";

const VALID_FACE: readonly QuizFaceShape[] = [
  "oval",
  "round",
  "square",
  "oblong",
  "heart",
  "diamond",
  "unsure",
];
const VALID_HAIR: readonly HairType[] = ["straight", "wavy", "curly", "coily"];
const VALID_LEN: readonly HairLength[] = ["short", "medium", "long"];
const VALID_MAINT: readonly MaintenanceLevel[] = ["low", "medium", "high"];
const VALID_STYLE: readonly StyleCategory[] = [
  "classic",
  "modern",
  "trendy",
  "professional",
  "bold",
];

export function RecommendationsClient() {
  const searchParams = useSearchParams();
  const { t, formatExplanation } = useLanguage();

  const answers: QuizAnswers | null = useMemo(() => {
    const face = searchParams.get("faceShape") as QuizFaceShape | null;
    const hair = searchParams.get("hairType") as HairType | null;
    const len = searchParams.get("hairLength") as HairLength | null;
    const maint = searchParams.get("maintenance") as MaintenanceLevel | null;
    const style = searchParams.get("style") as StyleCategory | null;

    if (
      face &&
      VALID_FACE.includes(face) &&
      hair &&
      VALID_HAIR.includes(hair) &&
      len &&
      VALID_LEN.includes(len) &&
      maint &&
      VALID_MAINT.includes(maint) &&
      style &&
      VALID_STYLE.includes(style)
    ) {
      return {
        faceShape: face,
        hairType: hair,
        currentHairLength: len,
        maintenancePreference: maint,
        preferredStyle: style,
      };
    }

    return null;
  }, [searchParams]);

  const result = useMemo(() => {
    if (!answers) return null;
    return generateRecommendations(HAIRSTYLES, answers);
  }, [answers]);

  if (!answers || !result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-3xl font-bold text-charcoal-950">
          {t.quiz.title}
        </h1>
        <p className="mt-3 text-sm text-stone-600 sm:text-base">
          {t.quiz.subtitle}
        </p>
        <Link
          href="/quiz"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-sm font-semibold text-charcoal-950 transition hover:bg-gold-400"
        >
          <span>{t.common.findMyHairstyle}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
            {t.quiz.resultsTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-stone-600 sm:text-base">
            {t.quiz.resultsSubtitle}
          </p>
        </div>

        <Link
          href="/quiz"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal-900 transition hover:border-gold-400"
        >
          <RotateCcw className="h-4 w-4 text-gold-600" aria-hidden="true" />
          <span>{t.quiz.retakeQuiz}</span>
        </Link>
      </div>

      {/* Selected Profile Summary */}
      <div className="mt-6 flex flex-wrap gap-2">
        {answers.faceShape && (
          <span className="rounded-full bg-charcoal-950 px-3.5 py-1.5 text-xs font-medium text-gold-300">
            {t.common.faceShapes}: {t.labels.faceShape[answers.faceShape]}
          </span>
        )}
        {answers.hairType && (
          <span className="rounded-full bg-cream-100 px-3.5 py-1.5 text-xs font-semibold text-charcoal-900">
            {t.labels.hairType[answers.hairType]}
          </span>
        )}
        {answers.currentHairLength && (
          <span className="rounded-full bg-cream-100 px-3.5 py-1.5 text-xs font-semibold text-charcoal-900">
            {t.labels.hairLength[answers.currentHairLength]}
          </span>
        )}
        {answers.maintenancePreference && (
          <span className="rounded-full bg-cream-100 px-3.5 py-1.5 text-xs font-semibold text-charcoal-900">
            {t.labels.maintenance[answers.maintenancePreference]}
          </span>
        )}
        {answers.preferredStyle && (
          <span className="rounded-full bg-cream-100 px-3.5 py-1.5 text-xs font-semibold text-charcoal-900">
            {t.labels.category[answers.preferredStyle]}
          </span>
        )}
      </div>

      {/* Subjective & Non-AI Disclaimer */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-gold-400/40 bg-gold-300/15 p-4 text-xs leading-relaxed text-charcoal-900 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
        <p>{t.quiz.disclaimer}</p>
      </div>

      {/* Primary Matches */}
      {result.hasStrongMatches ? (
        <section className="mt-10" data-testid="recommendations-grid">
          <h2 className="font-display text-2xl font-bold text-charcoal-950">
            {t.quiz.strongMatchesHeading}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.recommendations.map((rec, index) => (
              <HairstyleCard
                key={rec.hairstyle.id}
                hairstyle={rec.hairstyle}
                priority={index < 3}
                score={rec.score}
                requiresGrowingOut={rec.requiresGrowingOut}
                explanation={formatExplanation(rec, answers.preferredStyle)}
              />
            ))}
          </div>
        </section>
      ) : (
        <section className="mt-10 rounded-3xl border border-cream-200 bg-white p-8 text-center">
          <h2 className="font-display text-2xl font-bold text-charcoal-950">
            {t.quiz.noStrongMatchTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-stone-600">
            {t.quiz.noStrongMatchDesc}
          </p>
        </section>
      )}

      {/* Alternatives */}
      {result.alternatives.length > 0 && (
        <section className="mt-14 border-t border-cream-200 pt-10">
          <h2 className="font-display text-2xl font-bold text-charcoal-950">
            {t.quiz.alternativesHeading}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.alternatives.map((rec) => (
              <HairstyleCard
                key={rec.hairstyle.id}
                hairstyle={rec.hairstyle}
                score={rec.score}
                requiresGrowingOut={rec.requiresGrowingOut}
                explanation={formatExplanation(rec, answers.preferredStyle)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
