"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Briefcase,
  Check,
  Clock,
  Flame,
  Info,
  RotateCcw,
  Ruler,
  Sparkles,
  Waves,
  Zap,
} from "lucide-react";
import { HairstyleCard } from "@/components/hairstyles/HairstyleCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { FaceShapeIcon } from "@/components/ui/FaceShapeIcon";
import { HAIRSTYLES } from "@/data/hairstyles";
import { trackEvent } from "@/features/analytics/analytics";
import { trackCentralizedEvent } from "@/features/analytics/centralized";
import { generateRecommendations } from "@/features/recommendations/engine";
import { cn } from "@/lib/utils";
import type {
  FaceShape,
  HairLength,
  HairType,
  MaintenanceLevel,
  QuizAnswers,
  RecommendationResult,
  StyleCategory,
} from "@/types/hairstyle";

const FACE_OPTIONS: FaceShape[] = [
  "oval",
  "round",
  "square",
  "heart",
  "diamond",
  "oblong",
];

const HAIR_TYPE_OPTIONS: Array<{ id: HairType; hint: string }> = [
  { id: "straight", hint: "Lies flat without waves" },
  { id: "wavy", hint: "Soft S-shaped movement" },
  { id: "curly", hint: "Defined ringlets & bounce" },
  { id: "coily", hint: "Tight spirals & dense volume" },
];

const LENGTH_OPTIONS: Array<{ id: HairLength; hint: string }> = [
  { id: "short", hint: "Under 2 inches" },
  { id: "medium", hint: "2 to 4 inches" },
  { id: "long", hint: "4+ inches" },
];

const MAINTENANCE_OPTIONS: MaintenanceLevel[] = ["low", "medium", "high"];

const STYLE_OPTIONS: Array<{
  id: StyleCategory;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "classic", icon: Briefcase },
  { id: "modern", icon: Sparkles },
  { id: "professional", icon: Clock },
  { id: "trendy", icon: Zap },
  { id: "bold", icon: Flame },
];

const EMPTY_ANSWERS: QuizAnswers = {
  faceShape: null,
  hairType: null,
  currentHairLength: null,
  maintenancePreference: null,
  preferredStyle: null,
};

export function QuizClient() {
  const { t, formatExplanation } = useLanguage();
  const [answers, setAnswers] = useState<QuizAnswers>(EMPTY_ANSWERS);
  const [showUnsureGuide, setShowUnsureGuide] = useState(false);
  const [results, setResults] = useState<RecommendationResult | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    trackEvent("quiz_started", { entry_point: "single_page_quiz" });
  }, []);

  const selectedCount = useMemo(() => {
    let count = 0;
    if (answers.faceShape) count += 1;
    if (answers.hairType) count += 1;
    if (answers.currentHairLength) count += 1;
    if (answers.maintenancePreference) count += 1;
    if (answers.preferredStyle) count += 1;
    return count;
  }, [answers]);

  const progressPct = Math.round((selectedCount / 5) * 100);

  const toggleField = <K extends keyof QuizAnswers>(
    field: K,
    value: NonNullable<QuizAnswers[K]>
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [field]: prev[field] === value ? null : value,
    }));
  };

  const handleFindHairstyles = () => {
    const normalizedAnswers: QuizAnswers = {
      ...answers,
      faceShape: answers.faceShape ?? "unsure",
    };

    const computed = generateRecommendations(HAIRSTYLES, normalizedAnswers);
    setResults(computed);

    const skippedCount = 5 - selectedCount;

    trackEvent("quiz_completed", {
      face_shape: normalizedAnswers.faceShape ?? "unsure",
      hair_type: normalizedAnswers.hairType ?? "skipped",
      hair_length: normalizedAnswers.currentHairLength ?? "skipped",
      maintenance: normalizedAnswers.maintenancePreference ?? "skipped",
      style_preference: normalizedAnswers.preferredStyle ?? "skipped",
      result_count: computed.recommendations.length,
    });

    if (skippedCount > 0) {
      void trackCentralizedEvent({
        eventName: "quiz_completed",
        featurePhase: "phase1",
        metadata: { skipped_count: skippedCount, mode: "partial" },
      });
    }

    void trackCentralizedEvent({
      eventName: "recommended_hairstyle_clicked",
      featurePhase: "phase1",
      metadata: {
        result_count: computed.recommendations.length,
        selected_count: selectedCount,
      },
    });

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleReset = () => {
    setAnswers(EMPTY_ANSWERS);
    setResults(null);
    setShowUnsureGuide(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Header + Compact Progress */}
      <div className="flex flex-col justify-between gap-4 border-b border-cream-200 pb-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-gold-600 ring-1 ring-cream-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t.common.skipOptionalHint}
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
            {t.quiz.title}
          </h1>
          <p className="mt-1.5 text-sm text-stone-600 sm:text-base">
            {t.quiz.subtitle}
          </p>
        </div>

        <div className="w-full shrink-0 md:w-64">
          <div className="flex items-center justify-between text-xs font-semibold text-charcoal-900">
            <span data-testid="quiz-progress-text">
              {selectedCount} / 5 {t.common.preferencesSelected}
            </span>
            <span>{progressPct}%</span>
          </div>
          <div
            className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-cream-200"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gold-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Single-Page 5-Question Grid */}
      <div className="mt-8 space-y-8">
        {/* 1. Face Shape */}
        <section className="rounded-3xl border border-cream-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-charcoal-950 sm:text-xl">
                1. {t.quiz.q1Title}
              </h2>
              <p className="text-xs text-stone-600">{t.quiz.q1Desc}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowUnsureGuide((s) => !s)}
              className="inline-flex items-center gap-1 rounded-lg bg-cream-100 px-3 py-1.5 text-xs font-semibold text-charcoal-900 hover:bg-cream-200"
            >
              <Info className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
              {t.quiz.unsureGuideTitle}
            </button>
          </div>

          {showUnsureGuide && (
            <div
              data-testid="unsure-face-guide"
              className="mt-3 rounded-2xl border border-gold-400/40 bg-gold-300/15 p-3.5 text-xs text-charcoal-900"
            >
              <ul className="list-disc space-y-1 pl-4">
                {t.quiz.unsureGuideTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          <div
            role="radiogroup"
            aria-label={t.quiz.q1Title}
            className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-6"
          >
            {FACE_OPTIONS.map((option) => {
              const selected = answers.faceShape === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-testid={`quiz-face-${option}`}
                  onClick={() => toggleField("faceShape", option)}
                  className={cn(
                    "flex flex-col items-center rounded-2xl border p-3 text-center transition",
                    selected
                      ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                      : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                  )}
                >
                  <FaceShapeIcon
                    shape={option}
                    className={cn(
                      "h-10 w-9",
                      selected ? "text-gold-400" : "text-charcoal-800"
                    )}
                  />
                  <span className="mt-1.5 text-xs font-semibold">
                    {t.labels.faceShape[option]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Hair Type & 3. Current Hair Length */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-cream-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-charcoal-950 sm:text-xl">
              <Waves className="h-4.5 w-4.5 text-gold-600" aria-hidden="true" />
              2. {t.quiz.q2Title}
            </h2>
            <div
              role="radiogroup"
              aria-label={t.quiz.q2Title}
              className="mt-4 grid grid-cols-2 gap-2.5"
            >
              {HAIR_TYPE_OPTIONS.map(({ id, hint }) => {
                const selected = answers.hairType === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`quiz-hair-${id}`}
                    onClick={() => toggleField("hairType", id)}
                    className={cn(
                      "flex flex-col rounded-2xl border p-3.5 text-left transition",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <span className="flex items-center justify-between text-sm font-bold">
                      {t.labels.hairType[id]}
                      {selected && (
                        <Check className="h-4 w-4 text-gold-400" aria-hidden="true" />
                      )}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 text-[11px]",
                        selected ? "text-cream-200" : "text-stone-500"
                      )}
                    >
                      {hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-cream-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-charcoal-950 sm:text-xl">
              <Ruler className="h-4.5 w-4.5 text-gold-600" aria-hidden="true" />
              3. {t.quiz.q3Title}
            </h2>
            <div
              role="radiogroup"
              aria-label={t.quiz.q3Title}
              className="mt-4 grid grid-cols-3 gap-2.5"
            >
              {LENGTH_OPTIONS.map(({ id, hint }) => {
                const selected = answers.currentHairLength === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`quiz-length-${id}`}
                    onClick={() => toggleField("currentHairLength", id)}
                    className={cn(
                      "flex flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <span className="text-sm font-bold">
                      {t.labels.hairLength[id]}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 text-[11px]",
                        selected ? "text-cream-200" : "text-stone-500"
                      )}
                    >
                      {hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* 4. Maintenance & 5. Overall Style */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-cream-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-bold text-charcoal-950 sm:text-xl">
              4. {t.quiz.q4Title}
            </h2>
            <div
              role="radiogroup"
              aria-label={t.quiz.q4Title}
              className="mt-4 grid grid-cols-3 gap-2.5"
            >
              {MAINTENANCE_OPTIONS.map((option) => {
                const selected = answers.maintenancePreference === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`quiz-maintenance-${option}`}
                    onClick={() => toggleField("maintenancePreference", option)}
                    className={cn(
                      "flex flex-col rounded-2xl border p-3.5 text-left transition",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <span className="text-sm font-bold">
                      {t.labels.maintenance[option]}
                    </span>
                    <span
                      className={cn(
                        "mt-1 line-clamp-2 text-[11px]",
                        selected ? "text-cream-200" : "text-stone-500"
                      )}
                    >
                      {t.quiz.maintenanceDesc[option]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-cream-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-bold text-charcoal-950 sm:text-xl">
              5. {t.quiz.q5Title}
            </h2>
            <div
              role="radiogroup"
              aria-label={t.quiz.q5Title}
              className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
            >
              {STYLE_OPTIONS.map(({ id, icon: Icon }) => {
                const selected = answers.preferredStyle === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`quiz-style-${id}`}
                    onClick={() => toggleField("preferredStyle", id)}
                    className={cn(
                      "flex items-center gap-2 rounded-2xl border px-3.5 py-3 text-left text-sm font-bold transition",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        selected ? "text-gold-400" : "text-gold-600"
                      )}
                      aria-hidden="true"
                    />
                    <span>{t.labels.category[id]}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Submit / Reset Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleFindHairstyles}
            data-testid="find-my-hairstyles-btn"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-500 px-8 py-4 text-base font-bold text-charcoal-950 shadow-md transition hover:bg-gold-400"
          >
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>{t.common.findMyHairstylesCta}</span>
          </button>

          {selectedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              data-testid="quiz-restart-btn"
              className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-4 py-3.5 text-sm font-semibold text-charcoal-900 hover:border-gold-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.common.restart}</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Recommendation Results */}
      {results && (
        <div
          ref={resultsRef}
          id="quiz-results"
          data-testid="recommendations-grid"
          className="mt-14 scroll-mt-20 border-t border-cream-200 pt-10"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-charcoal-950 sm:text-3xl">
                {t.quiz.resultsTitle}
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                {t.quiz.resultsSubtitle}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-gold-400/40 bg-gold-300/15 p-3.5 text-xs text-charcoal-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
            <p>{t.quiz.disclaimer}</p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(results.hasStrongMatches
              ? results.recommendations
              : results.alternatives
            ).map((rec, index) => (
              <HairstyleCard
                key={rec.hairstyle.id}
                hairstyle={rec.hairstyle}
                priority={index < 3}
                score={rec.score}
                requiresGrowingOut={rec.requiresGrowingOut}
                explanation={formatExplanation(rec, answers.preferredStyle)}
                showExtendedDetails={index === 0}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
