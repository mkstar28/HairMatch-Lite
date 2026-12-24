import React, { Suspense } from "react";
import type { Metadata } from "next";
import { RecommendationsClient } from "@/components/quiz/RecommendationsClient";

export const metadata: Metadata = {
  title: "Your Hairstyle Recommendations",
  description:
    "Personalized rule-based men's hairstyle recommendations generated from your quiz answers.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RecommendationsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-stone-600 sm:px-6 lg:px-8">
          Calculating style matches…
        </div>
      }
    >
      <RecommendationsClient />
    </Suspense>
  );
}
