import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CatalogClient } from "@/components/hairstyles/CatalogClient";
import { siteConfig } from "@/config/site";
import { HAIRSTYLES } from "@/data/hairstyles";
import { HAIRSTYLE_COLLECTIONS } from "@/data/hairstyles/collections";

export const metadata: Metadata = {
  title: "Explore Men's Hairstyles — 20+ Curated Haircuts",
  description:
    "Browse modern, classic, and trendy men's hairstyles with reference photos, barber instructions, face shape suitability, and maintenance guides.",
  alternates: {
    canonical: "/hairstyles",
  },
  openGraph: {
    type: "website",
    title: `Explore Men's Hairstyles | ${siteConfig.name}`,
    description:
      "Browse modern, classic, and trendy men's hairstyles with reference photos, barber instructions, and face shape suitability.",
    url: `${siteConfig.url}/hairstyles`,
    images: [
      {
        url: `${siteConfig.url}/images/hero-editorial.jpg`,
        width: 1200,
        height: 900,
        alt: "HairMatch Lite men's hairstyle catalog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Explore Men's Hairstyles | ${siteConfig.name}`,
    description:
      "Browse modern, classic, and trendy men's hairstyles with reference photos and barber guides.",
    images: [`${siteConfig.url}/images/hero-editorial.jpg`],
  },
};

function ServerCatalogFallback() {
  return (
    <section
      aria-label="Men's hairstyle catalog"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <h1 className="font-display text-3xl font-bold text-charcoal-950 sm:text-4xl">
        Explore Men&apos;s Hairstyles
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-stone-600">
        Discover {HAIRSTYLES.length} curated men&apos;s haircuts with reference
        photographs, suitable face shapes, and barber instructions.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HAIRSTYLES.map((style) => (
          <article
            key={style.id}
            className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm"
          >
            <figure>
              <Link href={`/hairstyles/${style.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={style.imagePath}
                  alt={style.imageAlt}
                  width={600}
                  height={800}
                  loading="lazy"
                  className="aspect-[3/4] w-full object-cover object-top"
                />
              </Link>
              <figcaption className="p-5">
                <h2 className="font-display text-lg font-bold text-charcoal-950">
                  <Link href={`/hairstyles/${style.slug}`}>{style.name}</Link>
                </h2>
                <p className="mt-1.5 text-sm text-stone-600">
                  {style.description.en}
                </p>
              </figcaption>
            </figure>
          </article>
        ))}
      </div>
      <nav aria-label="Curated men's hairstyle guides" className="mt-10 flex flex-wrap gap-2.5">
        {HAIRSTYLE_COLLECTIONS.map((col) => (
          <Link
            key={col.slug}
            href={`/hairstyles/${col.slug}`}
            className="rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2 text-xs font-semibold text-charcoal-900"
          >
            {col.title}
          </Link>
        ))}
      </nav>
    </section>
  );
}

export default function HairstylesPage() {
  return (
    <Suspense fallback={<ServerCatalogFallback />}>
      <CatalogClient />
    </Suspense>
  );
}
