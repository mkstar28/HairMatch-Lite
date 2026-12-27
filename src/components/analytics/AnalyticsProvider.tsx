"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { siteConfig } from "@/config/site";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  CONSENT_CHANGE_EVENT,
  getAnalyticsConsent,
  isAnalyticsConfigured,
  setAnalyticsConsent,
} from "@/features/analytics/analytics";
import {
  getOrCreateVisitorContext,
  trackCentralizedEvent,
} from "@/features/analytics/centralized";
import type { AnalyticsConsentState } from "@/types/hairstyle";

/**
 * Loads optional Google Analytics 4 strictly after:
 * 1. NEXT_PUBLIC_GA_MEASUREMENT_ID is configured
 * 2. The visitor explicitly grants consent
 *
 * Tracks App Router route changes with send_page_view: false on initial config
 * so initial + subsequent page views are never duplicated.
 */
export function AnalyticsProvider() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const configured = isAnalyticsConfigured();
  const [consent, setConsent] = useState<AnalyticsConsentState>("unset");
  const [ready, setReady] = useState(false);
  const [gtagReady, setGtagReady] = useState(false);
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!configured) return;
    setConsent(getAnalyticsConsent());
    setReady(true);

    const handleConsentChange = (event: Event) => {
      const custom = event as CustomEvent<AnalyticsConsentState>;
      setConsent(custom.detail ?? getAnalyticsConsent());
    };

    window.addEventListener(CONSENT_CHANGE_EVENT, handleConsentChange);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, handleConsentChange);
  }, [configured]);

  useEffect(() => {
    const { isReturning } = getOrCreateVisitorContext();
    if (isReturning) {
      void trackCentralizedEvent({
        eventName: "returning_visitor_detected",
        featurePhase: "phase1",
        dedupeKey: "returning_visitor",
      });
    }
  }, []);

  useEffect(() => {
    // Centralized Phase 1 route-level tracking (deduplicated per session+path)
    void trackCentralizedEvent({
      eventName: "page_viewed",
      featurePhase: "phase1",
      metadata: { path: pathname },
      dedupeKey: `page_${pathname}`,
    });
    if (pathname === "/") {
      void trackCentralizedEvent({
        eventName: "homepage_visited",
        featurePhase: "phase1",
        dedupeKey: "homepage_visited",
      });
    } else if (pathname === "/hairstyles") {
      void trackCentralizedEvent({
        eventName: "catalog_opened",
        featurePhase: "phase1",
        dedupeKey: "catalog_opened",
      });
    } else if (pathname === "/grooming-guide") {
      void trackCentralizedEvent({
        eventName: "grooming_guide_viewed",
        featurePhase: "phase1",
        dedupeKey: "grooming_guide_viewed",
      });
    }
  }, [pathname]);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.info("[GA4 Diagnostics]", {
        configured,
        consent,
        gtagReady,
        note: !configured
          ? "NEXT_PUBLIC_GA_MEASUREMENT_ID is missing or invalid."
          : consent !== "granted"
            ? "GA4 script is paused until the user clicks 'Accept Analytics'."
            : "GA4 active.",
      });
    }
  }, [configured, consent, gtagReady]);

  useEffect(() => {
    if (!configured || consent !== "granted") return;
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      setGtagReady(true);
    }
  }, [configured, consent]);

  useEffect(() => {
    if (consent !== "granted") {
      setGtagReady(false);
      lastTrackedPath.current = null;
    }
  }, [consent]);

  useEffect(() => {
    if (!configured || consent !== "granted" || !gtagReady) return;
    if (lastTrackedPath.current === pathname) return;
    if (typeof window.gtag !== "function") return;

    window.gtag("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
    lastTrackedPath.current = pathname;
    if (process.env.NODE_ENV === "development") {
      console.info("[GA4 Diagnostics] page_view sent:", pathname);
    }
  }, [configured, consent, gtagReady, pathname]);

  if (!configured) return null;

  const measurementId = siteConfig.gaMeasurementId;

  return (
    <>
      {consent === "granted" && (
        <>
          <Script
            id="hairmatch-ga4-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
            strategy="afterInteractive"
            onLoad={() => setGtagReady(true)}
            onError={() => {
              if (process.env.NODE_ENV === "development") {
                console.warn(
                  "[GA4 Diagnostics] Failed to load gtag.js (check ad blocker, network, or CSP)."
                );
              }
            }}
          />
          <Script
            id="hairmatch-ga4-init"
            strategy="afterInteractive"
            onReady={() => setGtagReady(true)}
          >
            {`
              window.dataLayer = window.dataLayer || [];
              if (typeof window.gtag !== 'function') {
                window.gtag = function gtag(){window.dataLayer.push(arguments);};
              }
              if (!window.__hairmatchGaInitialized) {
                window.__hairmatchGaInitialized = true;
                window.gtag('consent', 'default', {
                  analytics_storage: 'denied',
                  ad_storage: 'denied',
                  ad_user_data: 'denied',
                  ad_personalization: 'denied',
                });
                window.gtag('consent', 'update', {
                  analytics_storage: 'granted',
                });
                window.gtag('js', new Date());
                window.gtag('config', '${measurementId}', { send_page_view: false, anonymize_ip: true });
              } else {
                window.gtag('consent', 'update', {
                  analytics_storage: 'granted',
                });
              }
            `}
          </Script>
        </>
      )}

      {ready && consent === "unset" && (
        <div
          role="region"
          aria-label="Analytics consent"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-2xl border border-gold-500/40 bg-charcoal-900 p-4 text-cream-50 shadow-2xl sm:flex sm:items-center sm:justify-between sm:gap-4"
        >
          <p className="text-xs leading-relaxed text-cream-200 sm:text-sm">
            {t.consent.message}{" "}
            <Link
              href="/privacy"
              className="underline decoration-gold-400 underline-offset-2 hover:text-gold-300"
            >
              {t.consent.privacyLink}
            </Link>
          </p>
          <div className="mt-3 flex shrink-0 items-center gap-2 sm:mt-0">
            <button
              type="button"
              onClick={() => {
                setAnalyticsConsent("denied");
                setConsent("denied");
              }}
              className="rounded-lg border border-charcoal-700 px-3 py-1.5 text-xs font-medium text-cream-200 transition hover:bg-charcoal-800"
            >
              {t.consent.decline}
            </button>
            <button
              type="button"
              onClick={() => {
                setAnalyticsConsent("granted");
                setConsent("granted");
              }}
              className="rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-semibold text-charcoal-950 transition hover:bg-gold-400"
            >
              {t.consent.accept}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
