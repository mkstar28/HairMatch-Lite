import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About HairMatch Lite",
  description:
    "Learn how HairMatch Lite works, how our transparent rule-based hairstyle recommendation engine scores cuts, and what is planned for future phases.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl lg:text-5xl">
        About {siteConfig.name}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-stone-600 sm:text-lg">
        {siteConfig.name} is a modern men&apos;s hairstyle discovery and haircut
        recommendation platform created by{" "}
        <span className="font-semibold text-gold-600">
          {siteConfig.creator.name}
        </span>
        . Our goal is simple: help men walk into the barber shop knowing what
        suits them and exactly how to ask for it.
      </p>

      <section className="mt-10 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-2xl font-bold text-charcoal-950">
          How Recommendations Work
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
          In Phase 1, {siteConfig.name} uses a transparent, rule-based 100-point
          scoring engine—no paid AI black box and no photo upload required.
          Every haircut is evaluated across five weighted factors:
        </p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Face Shape", points: "30 pts" },
            { label: "Hair Type", points: "25 pts" },
            { label: "Hair Length", points: "20 pts" },
            { label: "Maintenance", points: "15 pts" },
            { label: "Style Vibe", points: "10 pts" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-cream-200 bg-cream-50 p-4 text-center"
            >
              <p className="text-lg font-bold text-charcoal-950">
                {item.points}
              </p>
              <p className="mt-1 text-xs font-medium text-stone-600">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-charcoal-950">
          <Layers className="h-5 w-5 text-gold-600" aria-hidden="true" />
          Product Roadmap
        </h2>
        <div className="mt-5 space-y-4">
          {[
            {
              phase: "Phase 1 — Live Now",
              active: true,
              items:
                "20-style catalog, search & combined filters, barber instruction copy button, rule-based quiz, local saved styles, grooming guide, English/Tamil/Hindi support, and optional GA4 analytics.",
            },
            {
              phase: "Phase 2 — Planned",
              active: false,
              items:
                "Customer, barber shop, and admin accounts (Supabase Auth & PostgreSQL), nearby barber discovery, appointment booking, and live waiting queue tracking.",
            },
            {
              phase: "Phase 3 — Planned",
              active: false,
              items:
                "Consent-based AI virtual hairstyle preview with before-and-after comparison, private storage, free preview allowance, and credit packs.",
            },
          ].map((row) => (
            <div
              key={row.phase}
              className="flex items-start gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4"
            >
              {row.active ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <Clock3
                  className="mt-0.5 h-5 w-5 shrink-0 text-gold-600"
                  aria-hidden="true"
                />
              )}
              <div>
                <h3 className="text-sm font-bold text-charcoal-950">
                  {row.phase}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">
                  {row.items}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-charcoal-950 p-6 text-cream-50">
        <p className="text-sm text-cream-200">
          {siteConfig.creator.creditPrefix}{" "}
          <span className="font-semibold text-gold-400">
            {siteConfig.creator.name}
          </span>
        </p>
        <Link
          href="/quiz"
          className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-semibold text-charcoal-950 transition hover:bg-gold-400"
        >
          <span>Find My Hairstyle</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
