"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Compass,
  Scissors,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { HairstyleCard } from "@/components/hairstyles/HairstyleCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { FaceShapeIcon } from "@/components/ui/FaceShapeIcon";
import { GROOMING_ARTICLES } from "@/data/grooming-guide";
import { getEditorsPicks, getPopularHairstyles } from "@/data/hairstyles";
import { trackEvent } from "@/features/analytics/analytics";
import type { FaceShape } from "@/types/hairstyle";

const FACE_SHAPES: FaceShape[] = [
  "oval",
  "round",
  "square",
  "oblong",
  "heart",
  "diamond",
];

export function HomeClient() {
  const { t } = useLanguage();
  const popular = getPopularHairstyles(8);
  const editorsPicks = getEditorsPicks(4);
  const previewArticles = GROOMING_ARTICLES.slice(0, 3);

  const [bookingInterested, setBookingInterested] = useState(false);
  const [aiInterested, setAiInterested] = useState(false);

  const handleBookingInterest = () => {
    setBookingInterested(true);
    trackEvent("booking_interest", { source: "homepage_coming_soon" });
  };

  const handleAiInterest = () => {
    setAiInterested(true);
    trackEvent("ai_preview_interest", { source: "homepage_coming_soon" });
  };

  return (
    <div className="bg-cream-50">
      {/* 7.1 Hero Section */}
      <section className="relative overflow-hidden bg-charcoal-950 text-cream-50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          <div className="relative z-10 lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-charcoal-900 px-3.5 py-1 text-xs font-medium tracking-wide text-gold-300">
              <Scissors className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              {t.home.heroEyebrow}
            </p>
            <h1 className="font-display mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-cream-50 sm:text-5xl lg:text-6xl">
              {t.home.heroHeadline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cream-200 sm:text-lg">
              {t.home.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/quiz"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-semibold text-charcoal-950 shadow-sm transition hover:bg-gold-400"
              >
                <span>{t.home.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/hairstyles"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-charcoal-700 bg-charcoal-900 px-6 py-3.5 text-sm font-semibold text-cream-50 transition hover:border-gold-500/60 hover:bg-charcoal-850"
              >
                <span>{t.home.heroSecondaryCta}</span>
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-2xl overflow-hidden rounded-3xl border border-charcoal-800 bg-charcoal-900 shadow-2xl">
              <Image
                src="/images/hero-editorial.jpg"
                alt="Editorial portrait of a well-groomed man with a modern textured fade haircut"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-950/35 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7.2 Popular Hairstyles */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
              {t.home.popularTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-stone-600 sm:text-base">
              {t.home.popularSubtitle}
            </p>
          </div>
          <Link
            href="/hairstyles"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-charcoal-950 transition hover:text-gold-600"
          >
            <span>{t.home.viewAllStyles}</span>
            <ArrowRight className="h-4 w-4 text-gold-600" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((style, index) => (
            <HairstyleCard
              key={style.id}
              hairstyle={style}
              priority={index < 2}
            />
          ))}
        </div>
      </section>

      {/* 7.3 Browse by Face Shape */}
      <section className="border-y border-cream-200 bg-cream-100/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
              {t.home.faceShapeTitle}
            </h2>
            <p className="mt-2 text-sm text-stone-600 sm:text-base">
              {t.home.faceShapeSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {FACE_SHAPES.map((shape) => (
              <Link
                key={shape}
                href={`/hairstyles?faceShape=${shape}`}
                data-testid={`face-shape-link-${shape}`}
                className="group flex flex-col items-center rounded-2xl border border-cream-200 bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-100 text-charcoal-800 transition group-hover:bg-charcoal-950 group-hover:text-gold-400">
                  <FaceShapeIcon shape={shape} className="h-11 w-10" />
                </span>
                <span className="mt-3 text-sm font-semibold text-charcoal-950 group-hover:text-gold-600">
                  {t.labels.faceShape[shape]}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7.4 How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
            {t.home.howItWorksTitle}
          </h2>
          <p className="mt-2 text-sm text-stone-600 sm:text-base">
            {t.home.howItWorksSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: Compass,
              title: t.home.step1Title,
              desc: t.home.step1Desc,
            },
            {
              step: "02",
              icon: SlidersHorizontal,
              title: t.home.step2Title,
              desc: t.home.step2Desc,
            },
            {
              step: "03",
              icon: Scissors,
              title: t.home.step3Title,
              desc: t.home.step3Desc,
            },
          ].map(({ step, icon: Icon, title, desc }) => (
            <div
              key={step}
              className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-charcoal-950 text-gold-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-display text-2xl font-bold text-cream-300">
                  {step}
                </span>
              </div>
              <h3 className="font-display mt-5 text-xl font-bold text-charcoal-950">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 7.5 Editor's Picks */}
      <section className="bg-charcoal-950 text-cream-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-cream-50 sm:text-4xl">
                {t.home.editorsPicksTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-stone-400 sm:text-base">
                {t.home.editorsPicksSubtitle}
              </p>
            </div>
            <Link
              href="/quiz"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-gold-300 transition hover:text-gold-400"
            >
              <span>{t.home.heroPrimaryCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {editorsPicks.map((style) => (
              <HairstyleCard key={style.id} hairstyle={style} />
            ))}
          </div>
        </div>
      </section>

      {/* 7.6 Grooming Tips */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
              {t.home.groomingTipsTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-stone-600 sm:text-base">
              {t.home.groomingTipsSubtitle}
            </p>
          </div>
          <Link
            href="/grooming-guide"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-charcoal-950 transition hover:text-gold-600"
          >
            <span>{t.home.readFullGuide}</span>
            <ArrowRight className="h-4 w-4 text-gold-600" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {previewArticles.map((article) => (
            <article
              key={article.id}
              className="flex flex-col rounded-2xl border border-cream-200 bg-white p-6 shadow-sm transition hover:border-gold-400/70"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                {article.readTime}
              </span>
              <h3 className="font-display mt-2 text-xl font-bold text-charcoal-950">
                {article.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">
                {article.summary}
              </p>
              <Link
                href={`/grooming-guide#${article.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal-950 hover:text-gold-600"
              >
                <span>{t.home.readFullGuide}</span>
                <ArrowRight className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 7.7 Coming Soon */}
      <section className="border-t border-cream-200 bg-cream-100/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
              {t.home.comingSoonTitle}
            </h2>
            <p className="mt-2 text-sm text-stone-600 sm:text-base">
              {t.home.comingSoonSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Barber Shop Booking */}
            <div className="flex flex-col rounded-2xl border border-cream-200 bg-white p-7 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream-100 text-gold-600">
                  <CalendarClock className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-gold-400/50 bg-gold-300/20 px-3 py-1 text-xs font-semibold text-gold-600">
                  {t.common.comingSoon}
                </span>
              </div>
              <h3 className="font-display mt-5 text-2xl font-bold text-charcoal-950">
                {t.home.bookingCardTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-stone-600">
                {t.home.bookingCardItems.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={handleBookingInterest}
                  disabled={bookingInterested}
                  className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 py-2 text-xs font-semibold text-charcoal-900 transition hover:border-gold-400 hover:bg-white disabled:cursor-default disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-800"
                >
                  {bookingInterested ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.home.interestRecorded}
                    </>
                  ) : (
                    t.home.interestAction
                  )}
                </button>
              </div>
            </div>

            {/* AI Hairstyle Preview */}
            <div className="flex flex-col rounded-2xl border border-cream-200 bg-white p-7 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream-100 text-gold-600">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-gold-400/50 bg-gold-300/20 px-3 py-1 text-xs font-semibold text-gold-600">
                  {t.common.comingSoon}
                </span>
              </div>
              <h3 className="font-display mt-5 text-2xl font-bold text-charcoal-950">
                {t.home.aiCardTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-stone-600">
                {t.home.aiCardItems.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={handleAiInterest}
                  disabled={aiInterested}
                  className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 py-2 text-xs font-semibold text-charcoal-900 transition hover:border-gold-400 hover:bg-white disabled:cursor-default disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-800"
                >
                  {aiInterested ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.home.interestRecorded}
                    </>
                  ) : (
                    t.home.interestAction
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
