"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { FaceShapeIcon } from "@/components/ui/FaceShapeIcon";
import { siteConfig } from "@/config/site";
import { HAIRSTYLES } from "@/data/hairstyles";
import { trackEvent } from "@/features/analytics/analytics";
import { generateRecommendations } from "@/features/recommendations/engine";
import { cn } from "@/lib/utils";
import type {
  HairLength,
  HairType,
  MaintenanceLevel,
  QuizAnswers,
  QuizFaceShape,
  StyleCategory,
} from "@/types/hairstyle";

const TOTAL_STEPS = 5;

const FACE_OPTIONS: QuizFaceShape[] = [
  "oval",
  "round",
  "square",
  "oblong",
  "heart",
  "diamond",
  "unsure",
];
const HAIR_TYPE_OPTIONS: HairType[] = ["straight", "wavy", "curly", "coily"];
const LENGTH_OPTIONS: HairLength[] = ["short", "medium", "long"];
const MAINTENANCE_OPTIONS: MaintenanceLevel[] = ["low", "medium", "high"];
const STYLE_OPTIONS: StyleCategory[] = [
  "classic",
  "modern",
  "trendy",
  "professional",
];

const EMPTY_ANSWERS: QuizAnswers = {
  faceShape: null,
  hairType: null,
  currentHairLength: null,
  maintenancePreference: null,
  preferredStyle: null,
};

export function QuizClient() {
  const router = useRouter();
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<QuizAnswers>(EMPTY_ANSWERS);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    trackEvent("quiz_started", { entry_point: "quiz_page" });
  }, []);

  const currentSelectionPresent = (): boolean => {
    switch (step) {
      case 1:
        return Boolean(answers.faceShape);
      case 2:
        return Boolean(answers.hairType);
      case 3:
        return Boolean(answers.currentHairLength);
      case 4:
        return Boolean(answers.maintenancePreference);
      case 5:
        return Boolean(answers.preferredStyle);
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (!currentSelectionPresent()) {
      setError(t.quiz.validationError);
      return;
    }
    setError(null);

    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      return;
    }

    // Complete quiz: save draft in sessionStorage & navigate to /recommendations
    try {
      window.sessionStorage.setItem(
        siteConfig.storageKeys.quizDraft,
        JSON.stringify(answers)
      );
    } catch {
      // Fallback to URL query params below
    }

    const result = generateRecommendations(HAIRSTYLES, answers);
    trackEvent("quiz_completed", {
      face_shape: answers.faceShape ?? "unsure",
      hair_type: answers.hairType ?? "unknown",
      hair_length: answers.currentHairLength ?? "unknown",
      maintenance: answers.maintenancePreference ?? "unknown",
      style_preference: answers.preferredStyle ?? "unknown",
      result_count: result.recommendations.length,
    });

    const params = new URLSearchParams({
      faceShape: answers.faceShape ?? "unsure",
      hairType: answers.hairType ?? "",
      hairLength: answers.currentHairLength ?? "",
      maintenance: answers.maintenancePreference ?? "",
      style: answers.preferredStyle ?? "",
    });
    router.push(`/recommendations?${params.toString()}`);
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleRestart = () => {
    setAnswers(EMPTY_ANSWERS);
    setStep(1);
    setError(null);
    try {
      window.sessionStorage.removeItem(siteConfig.storageKeys.quizDraft);
    } catch {
      // Ignore storage errors
    }
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3.5 py-1 text-xs font-semibold text-gold-600 ring-1 ring-cream-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {t.quiz.stepLabel} {step} {t.quiz.ofLabel} {TOTAL_STEPS}
        </span>
        <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
          {t.quiz.title}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-stone-600 sm:text-base">
          {t.quiz.subtitle}
        </p>
      </div>

      {/* Progress Bar */}
      <div
        className="mt-8 h-2 w-full overflow-hidden rounded-full bg-cream-200"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${t.quiz.stepLabel} ${step} ${t.quiz.ofLabel} ${TOTAL_STEPS}`}
      >
        <div
          className="h-full rounded-full bg-gold-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="mt-8 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
        {step === 1 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-950">
              {t.quiz.q1Title}
            </h2>
            <p className="mt-1.5 text-sm text-stone-600">{t.quiz.q1Desc}</p>

            <div
              role="radiogroup"
              aria-label={t.quiz.q1Title}
              className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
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
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, faceShape: option }));
                      setError(null);
                    }}
                    className={cn(
                      "flex flex-col items-center rounded-2xl border p-4 text-center transition",
                      option === "unsure" && "col-span-2 sm:col-span-3 sm:flex-row sm:justify-center sm:gap-3",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <FaceShapeIcon
                      shape={option}
                      className={cn(
                        option === "unsure" ? "h-10 w-9" : "h-14 w-12",
                        selected ? "text-gold-400" : "text-charcoal-800"
                      )}
                    />
                    <span className="mt-2 text-sm font-semibold sm:mt-1.5">
                      {t.labels.faceShape[option]}
                    </span>
                  </button>
                );
              })}
            </div>

            {answers.faceShape === "unsure" && (
              <div
                data-testid="unsure-face-guide"
                className="mt-5 rounded-2xl border border-gold-400/50 bg-gold-300/15 p-4 text-xs leading-relaxed text-charcoal-900 sm:text-sm"
              >
                <p className="flex items-center gap-2 font-semibold text-charcoal-950">
                  <Info className="h-4 w-4 text-gold-600" aria-hidden="true" />
                  {t.quiz.unsureGuideTitle}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-stone-700">
                  {t.quiz.unsureGuideTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-950">
              {t.quiz.q2Title}
            </h2>
            <p className="mt-1.5 text-sm text-stone-600">{t.quiz.q2Desc}</p>
            <div
              role="radiogroup"
              aria-label={t.quiz.q2Title}
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {HAIR_TYPE_OPTIONS.map((option) => {
                const selected = answers.hairType === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`quiz-hair-${option}`}
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, hairType: option }));
                      setError(null);
                    }}
                    className={cn(
                      "flex items-center justify-between rounded-2xl border px-5 py-4 text-left font-semibold transition",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <span>{t.labels.hairType[option]}</span>
                    {selected && (
                      <Check className="h-4.5 w-4.5 text-gold-400" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-950">
              {t.quiz.q3Title}
            </h2>
            <p className="mt-1.5 text-sm text-stone-600">{t.quiz.q3Desc}</p>
            <div
              role="radiogroup"
              aria-label={t.quiz.q3Title}
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
            >
              {LENGTH_OPTIONS.map((option) => {
                const selected = answers.currentHairLength === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`quiz-length-${option}`}
                    onClick={() => {
                      setAnswers((prev) => ({
                        ...prev,
                        currentHairLength: option,
                      }));
                      setError(null);
                    }}
                    className={cn(
                      "flex flex-col items-center rounded-2xl border px-5 py-5 text-center font-semibold transition",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <span>{t.labels.hairLength[option]}</span>
                    {selected && (
                      <Check className="mt-2 h-4 w-4 text-gold-400" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-950">
              {t.quiz.q4Title}
            </h2>
            <p className="mt-1.5 text-sm text-stone-600">{t.quiz.q4Desc}</p>
            <div
              role="radiogroup"
              aria-label={t.quiz.q4Title}
              className="mt-6 space-y-3"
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
                    onClick={() => {
                      setAnswers((prev) => ({
                        ...prev,
                        maintenancePreference: option,
                      }));
                      setError(null);
                    }}
                    className={cn(
                      "flex w-full items-start justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <div>
                      <p className="font-semibold">
                        {t.labels.maintenance[option]}
                      </p>
                      <p
                        className={cn(
                          "mt-1 text-xs leading-relaxed sm:text-sm",
                          selected ? "text-cream-200" : "text-stone-600"
                        )}
                      >
                        {t.quiz.maintenanceDesc[option]}
                      </p>
                    </div>
                    {selected && (
                      <Check
                        className="mt-1 h-4.5 w-4.5 shrink-0 text-gold-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 5 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-charcoal-950">
              {t.quiz.q5Title}
            </h2>
            <p className="mt-1.5 text-sm text-stone-600">{t.quiz.q5Desc}</p>
            <div
              role="radiogroup"
              aria-label={t.quiz.q5Title}
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {STYLE_OPTIONS.map((option) => {
                const selected = answers.preferredStyle === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`quiz-style-${option}`}
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, preferredStyle: option }));
                      setError(null);
                    }}
                    className={cn(
                      "flex items-center justify-between rounded-2xl border px-5 py-4 text-left font-semibold transition",
                      selected
                        ? "border-gold-500 bg-charcoal-950 text-cream-50 shadow-md"
                        : "border-cream-200 bg-cream-50 text-charcoal-900 hover:border-gold-400"
                    )}
                  >
                    <span>{t.labels.category[option]}</span>
                    {selected && (
                      <Check className="h-4.5 w-4.5 text-gold-400" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Validation Error */}
        {error && (
          <div
            role="alert"
            data-testid="quiz-error"
            className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 1}
              data-testid="quiz-back-btn"
              className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal-900 transition hover:border-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.common.back}</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              data-testid="quiz-restart-btn"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium text-stone-600 transition hover:bg-cream-100 hover:text-charcoal-950"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.restart}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleNext}
            data-testid="quiz-next-btn"
            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-2.5 text-sm font-semibold text-charcoal-950 shadow-sm transition hover:bg-gold-400"
          >
            <span>
              {step === TOTAL_STEPS ? t.quiz.seeResults : t.common.next}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
