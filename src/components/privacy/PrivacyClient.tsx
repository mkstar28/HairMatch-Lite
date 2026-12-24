"use client";

import React, { useEffect, useState } from "react";
import { Check, ShieldCheck, Trash2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  clearAnalyticsConsent,
  getAnalyticsConsent,
  isAnalyticsConfigured,
  setAnalyticsConsent,
} from "@/features/analytics/analytics";
import type { AnalyticsConsentState } from "@/types/hairstyle";

export function PrivacyClient() {
  const { clearFavorites } = useFavorites();
  const { setLocale } = useLanguage();
  const analyticsConfigured = isAnalyticsConfigured();
  const [consent, setConsent] = useState<AnalyticsConsentState>("unset");
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    setConsent(getAnalyticsConsent());
  }, []);

  const handleClearLocalData = () => {
    clearFavorites();
    clearAnalyticsConsent();
    setConsent("unset");
    setLocale(siteConfig.defaultLocale);
    try {
      window.localStorage.removeItem(siteConfig.storageKeys.favorites);
      window.localStorage.removeItem(siteConfig.storageKeys.language);
      window.localStorage.removeItem(siteConfig.storageKeys.analyticsConsent);
      window.sessionStorage.removeItem(siteConfig.storageKeys.quizDraft);
    } catch {
      // Ignore storage access errors
    }
    setCleared(true);
    setTimeout(() => setCleared(false), 4000);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-charcoal-950 text-gold-400">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
          Privacy Policy
        </h1>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
        This page accurately describes how {siteConfig.name} (Phase 1) handles
        data in your browser. We collect as little information as possible and
        do not require accounts, photo uploads, or payments.
      </p>

      <div className="mt-8 space-y-6">
        <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="font-display text-xl font-bold text-charcoal-950">
            1. Local Browser Storage
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            To keep Phase 1 fast and account-free, {siteConfig.name} stores the
            following preferences only inside your browser&apos;s{" "}
            <code className="rounded bg-cream-100 px-1.5 py-0.5 text-xs">
              localStorage
            </code>{" "}
            and{" "}
            <code className="rounded bg-cream-100 px-1.5 py-0.5 text-xs">
              sessionStorage
            </code>
            :
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-stone-700">
            <li>Saved hairstyle IDs (favorites).</li>
            <li>Selected display language (English, Tamil, or Hindi).</li>
            <li>Your analytics consent choice (if analytics is enabled).</li>
            <li>Temporary quiz selections for displaying your results.</li>
          </ul>
          <p className="mt-3 text-sm text-stone-600">
            None of your saved hairstyles or quiz selections are sent to a
            personal account database in Phase 1.
          </p>
        </section>

        <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="font-display text-xl font-bold text-charcoal-950">
            2. Optional Website Analytics
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            {siteConfig.name} supports optional Google Analytics 4 (GA4) when a
            site operator sets{" "}
            <code className="rounded bg-cream-100 px-1.5 py-0.5 text-xs">
              NEXT_PUBLIC_GA_MEASUREMENT_ID
            </code>
            . When configured, analytics scripts do not load until you click
            Accept. We never send names, email addresses, phone numbers, photos,
            or free-text search queries in custom events.
          </p>

          {analyticsConfigured ? (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-cream-50 p-4 ring-1 ring-cream-200">
              <span className="text-sm font-medium text-charcoal-900">
                Current consent status:{" "}
                <strong className="capitalize">{consent}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setAnalyticsConsent("granted");
                  setConsent("granted");
                }}
                className="rounded-lg bg-charcoal-950 px-3 py-1.5 text-xs font-semibold text-gold-300 hover:bg-charcoal-800"
              >
                Accept Analytics
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnalyticsConsent("denied");
                  setConsent("denied");
                }}
                className="rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold text-charcoal-900 hover:border-gold-400"
              >
                Decline Analytics
              </button>
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-cream-50 px-4 py-3 text-xs font-medium text-stone-600 ring-1 ring-cream-200">
              Analytics status: Not currently configured on this instance. No
              tracking scripts are loaded.
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="font-display text-xl font-bold text-charcoal-950">
            3. What Phase 1 Does Not Collect
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-stone-700">
            <li>No login credentials or user accounts.</li>
            <li>No user photos or biometric uploads.</li>
            <li>No payment card or billing details.</li>
            <li>No phone numbers, emails, or physical addresses.</li>
          </ul>
        </section>

        <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="font-display text-xl font-bold text-charcoal-950">
            4. Clear Your Local Data
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Remove all saved hairstyles, language preference, analytics consent
            choice, and temporary quiz state stored in this browser.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleClearLocalData}
              data-testid="privacy-clear-data-btn"
              className="inline-flex items-center gap-2 rounded-xl bg-charcoal-950 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-charcoal-800"
            >
              <Trash2 className="h-4 w-4 text-gold-400" aria-hidden="true" />
              <span>Clear Saved Data &amp; Preferences</span>
            </button>
            {cleared && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <Check className="h-4 w-4" aria-hidden="true" />
                Local data cleared.
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
