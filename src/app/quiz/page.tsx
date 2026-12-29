import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { QuizClient } from "@/components/quiz/QuizClient";

export const metadata: Metadata = {
  title: "Find the Best Hairstyles for Your Face Shape — Men's Haircut Quiz",
  description:
    "Take a quick 5-step quiz to match your face shape, hair type, hair length, and styling routine with the best hairstyles for men.",
  alternates: {
    canonical: "/quiz",
  },
  openGraph: {
    type: "website",
    title: `Find the Best Hairstyles for Your Face Shape | ${siteConfig.name}`,
    description:
      "Match your face shape, hair type, and hair length with personalized men's haircut ideas and barber instructions.",
    url: `${siteConfig.url}/quiz`,
    images: [
      {
        url: `${siteConfig.url}/images/hero-editorial.jpg`,
        width: 1200,
        height: 900,
        alt: "HairMatch Lite personalized men's hairstyle quiz",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Find the Best Hairstyles for Your Face Shape | ${siteConfig.name}`,
    description:
      "Match your face shape, hair type, and hair length with personalized men's haircut ideas.",
    images: [`${siteConfig.url}/images/hero-editorial.jpg`],
  },
};

export default function QuizPage() {
  return <QuizClient />;
}
