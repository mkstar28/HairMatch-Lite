import { HAIRSTYLES } from "@/data/hairstyles";
import type { FaceShape, Hairstyle } from "@/types/hairstyle";

export interface HairstyleCollection {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  faceShape?: FaceShape;
  guideNotes: string[];
  featuredImagePaths: string[];
}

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
  if (!collection.faceShape) return HAIRSTYLES;
  return HAIRSTYLES.filter((h) =>
    h.suitableFaceShapes.includes(collection.faceShape!)
  );
}
