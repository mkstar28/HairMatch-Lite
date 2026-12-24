import type { Metadata } from "next";
import { PrivacyClient } from "@/components/privacy/PrivacyClient";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How HairMatch Lite stores favorites and language preferences locally in your browser and handles optional Google Analytics consent.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return <PrivacyClient />;
}
