import type { Metadata } from "next";
import { QuizClient } from "@/components/quiz/QuizClient";

export const metadata: Metadata = {
  title: "Find My Hairstyle Quiz — Personalized Haircut Match",
  description:
    "Answer five simple questions about your face shape, hair type, length, and routine to receive transparent, rule-based hairstyle recommendations.",
  alternates: {
    canonical: "/quiz",
  },
};

export default function QuizPage() {
  return <QuizClient />;
}
