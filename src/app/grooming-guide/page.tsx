import type { Metadata } from "next";
import { GroomingGuideClient } from "@/components/guide/GroomingGuideClient";

export const metadata: Metadata = {
  title: "Men's Grooming Guide — Barber Tips, Styling & Maintenance",
  description:
    "Practical grooming guides on face shapes, explaining haircuts to your barber, styling products, fades, curly hair, and everyday hair maintenance.",
  alternates: {
    canonical: "/grooming-guide",
  },
};

export default function GroomingGuidePage() {
  return <GroomingGuideClient />;
}
