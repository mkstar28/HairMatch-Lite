import { HAIRSTYLES } from "@/data/hairstyles";
import type {
  FaceShape,
  HairLength,
  HairType,
  Hairstyle,
} from "@/types/hairstyle";

export interface HairstyleCollection {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  faceShape?: FaceShape;
  hairLength?: HairLength;
  hairType?: HairType;
  slugs?: string[];
  guideNotes: string[];
  featuredImagePaths: string[];
}

const TOP_10_SLUGS = [
  "textured-crop",
  "french-crop",
  "low-fade",
  "mid-fade",
  "crew-cut",
  "quiff",
  "pompadour",
  "classic-side-part",
  "curly-fringe",
  "modern-mullet",
];

export const HAIRSTYLE_COLLECTIONS: HairstyleCollection[] = [
  {
    slug: "men-haircuts",
    title: "Men's Haircuts & Hairstyles Guide",
    seoTitle: "Men's Haircuts & Hairstyles — 24 Styles with Barber Instructions",
    description:
      "Explore 24 curated men's haircuts including fades, crops, quiffs, pompadours, and long layered styles with front, side, and back reference photos.",
    guideNotes: [
      "Compare Front, Left-Side, Right-Side, and Back angles before visiting your barber.",
      "Every haircut includes copyable barber instructions and maintenance estimates.",
    ],
    featuredImagePaths: HAIRSTYLES.slice(0, 4).map((h) => h.imagePath),
  },
  {
    slug: "top-10-hairstyles-for-men",
    title: "Top 10 Hairstyles for Men",
    seoTitle: "Top 10 Hairstyles for Men — Best & Trending Men's Haircuts",
    description:
      "Discover the top 10 hairstyles for men—from textured crops and clean fades to classic side parts and curly fringes—with real barber instructions and photos.",
    slugs: TOP_10_SLUGS,
    guideNotes: [
      "Selected for versatility across straight, wavy, and curly hair textures.",
      "Each style includes face-shape suitability, daily styling time, and AI Try-On.",
    ],
    featuredImagePaths: HAIRSTYLES.filter((h) => TOP_10_SLUGS.includes(h.slug))
      .slice(0, 4)
      .map((h) => h.imagePath),
  },
  {
    slug: "short-hairstyles-for-men",
    title: "Short Hairstyles for Men",
    seoTitle: "Short Hairstyles for Men — Low-Maintenance Cuts & Fades",
    description:
      "Browse sharp, low-maintenance short hairstyles for men including buzz cuts, crew cuts, French crops, textured crops, and clean fades.",
    hairLength: "short",
    guideNotes: [
      "Short cuts typically require 1–5 minutes of daily styling and clean up every 2–4 weeks.",
      "Ask your barber for the exact guard number or fade height shown on each style page.",
    ],
    featuredImagePaths: HAIRSTYLES.filter((h) => h.requiredHairLength === "short")
      .slice(0, 4)
      .map((h) => h.imagePath),
  },
  {
    slug: "medium-hairstyles-for-men",
    title: "Medium Hairstyles for Men",
    seoTitle: "Medium Hairstyles for Men — Quiffs, Pompadours & Two Blocks",
    description:
      "Explore versatile medium hairstyles for men such as the quiff, pompadour, classic side part, undercut, and two block with styling tips.",
    hairLength: "medium",
    guideNotes: [
      "Medium-length hair (2–5 inches on top) balances natural movement with structured volume.",
      "Pair with matte clay or light pomade depending on whether you want texture or shine.",
    ],
    featuredImagePaths: HAIRSTYLES.filter((h) => h.requiredHairLength === "medium")
      .slice(0, 4)
      .map((h) => h.imagePath),
  },
  {
    slug: "long-hairstyles-for-men",
    title: "Long Hairstyles for Men",
    seoTitle: "Long Hairstyles for Men — Bro Flow, Wolf Cut & Layered Styles",
    description:
      "Find flattering long hairstyles for men including the bro flow, modern mullet, wolf cut, and long layered hair with maintenance advice.",
    hairLength: "long",
    guideNotes: [
      "Internal layering prevents bulk and helps long hair frame your face naturally.",
      "Use lightweight leave-in conditioner or sea salt spray to keep natural flow without stiffness.",
    ],
    featuredImagePaths: HAIRSTYLES.filter((h) => h.requiredHairLength === "long")
      .slice(0, 4)
      .map((h) => h.imagePath),
  },
  {
    slug: "curly-hairstyles-for-men",
    title: "Curly Hairstyles for Men",
    seoTitle: "Curly Hairstyles for Men — Curly Fringe, Burst Fade & Taper Cuts",
    description:
      "Discover the best curly hairstyles for men—including curly fringe, burst fade, textured crop, and modern mullet—designed to define natural curls.",
    hairType: "curly",
    guideNotes: [
      "Keeping weight on top with tapered or faded sides prevents the sides from puffing out.",
      "Scrunch with curl cream on damp hair and air-dry or diffuse on low heat.",
    ],
    featuredImagePaths: HAIRSTYLES.filter((h) =>
      h.suitableHairTypes.includes("curly")
    )
      .slice(0, 4)
      .map((h) => h.imagePath),
  },
  {
    slug: "oval-face-haircuts",
    title: "Best Haircuts for Oval Face Shapes",
    seoTitle: "Best Men's Haircuts for Oval Face Shapes",
    description:
      "Discover men's hairstyles that complement balanced oval face proportions—from textured crops and classic side parts to modern quiffs and fades.",
    faceShape: "oval",
    guideNotes: [
      "Oval faces have naturally balanced proportions and suit almost any haircut length.",
      "Avoid heavy forward fringes if you prefer to highlight your jawline and cheekbones.",
    ],
    featuredImagePaths: HAIRSTYLES.filter((h) =>
      h.suitableFaceShapes.includes("oval")
    )
      .slice(0, 4)
      .map((h) => h.imagePath),
  },
  {
    slug: "round-face-haircuts",
    title: "Best Haircuts for Round Face Shapes",
    seoTitle: "Best Men's Haircuts for Round Face Shapes",
    description:
      "Explore men's hairstyles that add vertical height and clean side definition to elongate and sharpen round face shapes.",
    faceShape: "round",
    guideNotes: [
      "High fades, quiffs, and pompadours add height on top while keeping the sides slim.",
      "Structured crops with tapered temples create crisp angular contrast.",
    ],
    featuredImagePaths: HAIRSTYLES.filter((h) =>
      h.suitableFaceShapes.includes("round")
    )
      .slice(0, 4)
      .map((h) => h.imagePath),
  },
  {
    slug: "square-face-haircuts",
    title: "Best Haircuts for Square Face Shapes",
    seoTitle: "Best Men's Haircuts for Square Face Shapes",
    description:
      "Sharp, timeless men's haircuts that complement strong square jawlines—including crew cuts, buzz cuts, side parts, and taper fades.",
    faceShape: "square",
    guideNotes: [
      "Clean fades and classic tapers highlight an already defined jawline.",
      "Both ultra-short cuts and structured medium styles pair naturally with square proportions.",
    ],
    featuredImagePaths: HAIRSTYLES.filter((h) =>
      h.suitableFaceShapes.includes("square")
    )
      .slice(0, 4)
      .map((h) => h.imagePath),
  },
];

export function getCollectionBySlug(
  slug: string
): HairstyleCollection | undefined {
  return HAIRSTYLE_COLLECTIONS.find((c) => c.slug === slug);
}

export function getHairstylesForCollection(
  collection: HairstyleCollection
): Hairstyle[] {
  if (collection.slugs && collection.slugs.length > 0) {
    return collection.slugs
      .map((slug) => HAIRSTYLES.find((h) => h.slug === slug))
      .filter((h): h is Hairstyle => Boolean(h));
  }
  return HAIRSTYLES.filter((h) => {
    if (
      collection.faceShape &&
      !h.suitableFaceShapes.includes(collection.faceShape)
    ) {
      return false;
    }
    if (
      collection.hairLength &&
      h.requiredHairLength !== collection.hairLength
    ) {
      return false;
    }
    if (
      collection.hairType &&
      !h.suitableHairTypes.includes(collection.hairType)
    ) {
      return false;
    }
    return true;
  });
}
