import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogClient } from "@/components/hairstyles/CatalogClient";

export const metadata: Metadata = {
  title: "Explore Men's Hairstyles — 20 Curated Haircuts",
  description:
    "Browse 20 modern, classic, and trendy men's hairstyles. Filter by face shape, hair type, hair length, maintenance level, and style category.",
  alternates: {
    canonical: "/hairstyles",
  },
};

export default function HairstylesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-stone-600 sm:px-6 lg:px-8">
          Loading hairstyle catalog…
        </div>
      }
    >
      <CatalogClient />
    </Suspense>
  );
}
