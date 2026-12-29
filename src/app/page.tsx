import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { HomeClient } from "@/components/home/HomeClient";

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.name} — Best Hairstyles for Men & AI Haircut Try-On`,
  },
  description:
    "Explore trending hairstyles for men with pictures, face-shape matching, barber instructions, and AI virtual hairstyle try-on.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    title: `${siteConfig.name} — Best Hairstyles for Men & AI Haircut Try-On`,
    description:
      "Explore trending hairstyles for men with pictures, face-shape matching, barber instructions, and AI virtual hairstyle try-on.",
    url: siteConfig.url,
    images: [
      {
        url: `${siteConfig.url}/images/hero-editorial.jpg`,
        width: 1200,
        height: 900,
        alt: "HairMatch Lite men's hairstyle editorial portrait",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Best Hairstyles for Men & AI Haircut Try-On`,
    description:
      "Explore trending hairstyles for men with pictures, face-shape matching, and AI virtual hairstyle try-on.",
    images: [`${siteConfig.url}/images/hero-editorial.jpg`],
  },
};

export default function HomePage() {
  return <HomeClient />;
}
