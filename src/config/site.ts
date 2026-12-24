export const siteConfig = {
  name: "HairMatch Lite",
  tagline: "Find the hairstyle that suits you.",
  description:
    "Discover men's hairstyles that match your face shape, hair type, and personal style. Explore detailed barber instructions, styling tips, and personalized haircut recommendations.",
  creator: {
    name: "MK Star",
    creditPrefix: "Powered by",
    creditText: "Powered by MK Star",
  },
  // Configurable via environment variable; never hardcode an unregistered domain.
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  ),
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
  defaultLocale: "en" as const,
  supportedLocales: ["en", "ta", "hi"] as const,
  storageKeys: {
    favorites: "hairmatch_lite_favorites_v1",
    language: "hairmatch_lite_language_v1",
    analyticsConsent: "hairmatch_lite_analytics_consent_v1",
    quizDraft: "hairmatch_lite_quiz_draft_v1",
  },
  // Contact info intentionally left unconfigured until an official channel exists.
  contact: {
    email: null as string | null,
    phone: null as string | null,
    address: null as string | null,
  },
} as const;

export type SupportedLocale = (typeof siteConfig.supportedLocales)[number];
