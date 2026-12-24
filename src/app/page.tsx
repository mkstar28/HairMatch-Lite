import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { HomeClient } from "@/components/home/HomeClient";

export const metadata: Metadata = {
  title: `${siteConfig.name} — Find the Perfect Hairstyle for Your Face`,
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return <HomeClient />;
}
