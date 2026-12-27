import React, { Suspense } from "react";
import type { Metadata } from "next";
import { VirtualTryOnClient } from "@/components/try-on/VirtualTryOnClient";

export const metadata: Metadata = {
  title: "AI Virtual Hairstyle Try-On",
  description:
    "Preview men's hairstyles on your own front-facing selfie with our consent-first AI Virtual Try-On and interactive before-and-after comparison slider.",
  alternates: {
    canonical: "/virtual-try-on",
  },
};

export default function VirtualTryOnPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-stone-600 sm:px-6 lg:px-8">
          Loading AI Virtual Try-On…
        </div>
      }
    >
      <VirtualTryOnClient />
    </Suspense>
  );
}
