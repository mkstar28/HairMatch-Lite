import React, { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { VirtualTryOnClient } from "@/components/try-on/VirtualTryOnClient";

export const metadata: Metadata = {
  title: "AI Hairstyle Try-On for Men — Virtual Haircut Preview",
  description:
    "Try trending men's hairstyles on your own front-facing selfie with our consent-first AI hairstyle try-on for men and before-and-after comparison slider.",
  alternates: {
    canonical: "/virtual-try-on",
  },
  openGraph: {
    type: "website",
    title: `AI Hairstyle Try-On for Men | ${siteConfig.name}`,
    description:
      "Preview men's haircut ideas on your own photo using our consent-first AI virtual hairstyle try-on.",
    url: `${siteConfig.url}/virtual-try-on`,
    images: [
      {
        url: `${siteConfig.url}/images/hero-editorial.jpg`,
        width: 1200,
        height: 900,
        alt: "HairMatch Lite AI hairstyle try-on for men",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `AI Hairstyle Try-On for Men | ${siteConfig.name}`,
    description:
      "Preview men's haircut ideas on your own photo using our consent-first AI virtual hairstyle try-on.",
    images: [`${siteConfig.url}/images/hero-editorial.jpg`],
  },
};

export default function VirtualTryOnPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold text-charcoal-950 sm:text-4xl">
            AI Hairstyle Try-On for Men
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Loading consent-first virtual haircut preview…
          </p>
        </section>
      }
    >
      <VirtualTryOnClient />
    </Suspense>
  );
}
