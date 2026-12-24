"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { siteConfig } from "@/config/site";
import {
  getTranslations,
  type TranslationDictionary,
} from "@/data/translations";
import { trackEvent } from "@/features/analytics/analytics";
import type {
  HairstyleRecommendation,
  Locale,
  StyleCategory,
} from "@/types/hairstyle";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: TranslationDictionary;
  formatExplanation: (
    rec: HairstyleRecommendation,
    preferredStyle: StyleCategory | null
  ) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(siteConfig.defaultLocale);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(siteConfig.storageKeys.language);
      if (saved === "en" || saved === "ta" || saved === "hi") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(siteConfig.storageKeys.language, next);
    } catch {
      // Ignore storage access errors.
    }
    trackEvent("language_selected", { locale: next });
  };

  const t = useMemo(() => getTranslations(locale), [locale]);

  const formatExplanation = useMemo(
    () =>
      (rec: HairstyleRecommendation, preferredStyle: StyleCategory | null) => {
        const parts: string[] = [];
        const { explanationKey } = rec;

        if (explanationKey.faceShape === "unsure") {
          parts.push(t.quiz.reasonFaceUnsure);
        } else if (explanationKey.faceShape !== "neutral") {
          parts.push(
            t.quiz.reasonFaceMatch.replace(
              "{value}",
              t.labels.faceShape[explanationKey.faceShape].toLowerCase()
            )
          );
        }

        if (explanationKey.hairType !== "neutral") {
          parts.push(
            t.quiz.reasonHairMatch.replace(
              "{value}",
              t.labels.hairType[explanationKey.hairType].toLowerCase()
            )
          );
        }

        if (explanationKey.maintenance !== "neutral") {
          parts.push(
            t.quiz.reasonMaintenance.replace(
              "{value}",
              t.labels.maintenance[explanationKey.maintenance].toLowerCase()
            )
          );
        }

        if (explanationKey.lengthStatus === "ready") {
          parts.push(t.quiz.reasonLengthReady);
        } else if (explanationKey.lengthStatus === "longer") {
          parts.push(t.quiz.reasonLengthLonger);
        } else {
          parts.push(t.quiz.reasonLengthGrow);
        }

        if (explanationKey.styleMatch && preferredStyle) {
          parts.push(
            t.quiz.reasonStyleMatch.replace(
              "{value}",
              t.labels.category[preferredStyle].toLowerCase()
            )
          );
        }

        if (parts.length === 0) {
          return `${t.quiz.recommendedBecausePrefix} ${t.quiz.reasonFaceUnsure}.`;
        }

        if (parts.length === 1) {
          return `${t.quiz.recommendedBecausePrefix} ${parts[0]}.`;
        }

        const last = parts.pop();
        return `${t.quiz.recommendedBecausePrefix} ${parts.join(", ")} and ${last}.`;
      },
    [t]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, formatExplanation }),
    [locale, t, formatExplanation]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
