export interface ReferenceHairstyleSpec {
  slug: string;
  hairstyleId: string;
  name: string;
  description: string;
  modelPersona: string;
  hairTexture: string;
}

/**
 * The 20 requested men's hairstyle reference specifications for Google Gemini Nano Banana generation.
 * Uses diverse realistic male models, natural hair textures, and consistent barber studio lighting.
 */
export const REFERENCE_HAIRSTYLE_SPECS: ReferenceHairstyleSpec[] = [
  {
    slug: "low-fade",
    hairstyleId: "hs-low-fade",
    name: "Low Taper Fade",
    description:
      "Subtle low taper fade starting just above the ears and curving cleanly around the nape with textured fullness on top.",
    modelPersona: "South Asian man in his late 20s with neatly trimmed stubble wearing a dark navy knit crewneck",
    hairTexture: "thick straight-to-wavy dark hair",
  },
  {
    slug: "mid-fade",
    hairstyleId: "hs-mid-fade",
    name: "Mid Taper Fade",
    description:
      "Balanced mid taper fade beginning midway up the temples into a neat matte textured top.",
    modelPersona: "Hispanic man in his mid 20s wearing a minimalist charcoal overshirt",
    hairTexture: "medium-density straight dark brown hair",
  },
  {
    slug: "high-fade",
    hairstyleId: "hs-high-fade",
    name: "High Fade",
    description:
      "Bold high skin fade rising near the temples with crisp contrast and short structured length on top.",
    modelPersona: "Athletic Black man in his late 20s with a crisp beard lineup wearing a matte black tee",
    hairTexture: "tightly coiled natural 4C hair",
  },
  {
    slug: "french-crop",
    hairstyleId: "hs-french-crop",
    name: "French Crop",
    description:
      "Cropped top with a distinct straight blunt horizontal fringe across the upper forehead and tight mid-high fade.",
    modelPersona: "European man in his late 20s wearing a dark slate minimalist jacket",
    hairTexture: "fine straight medium-brown hair",
  },
  {
    slug: "textured-crop",
    hairstyleId: "hs-textured-crop",
    name: "Textured Crop",
    description:
      "Choppy layered texture on top brushed slightly forward with a short textured fringe and clean mid taper.",
    modelPersona: "South Asian man in his mid 20s wearing a black mock-neck t-shirt",
    hairTexture: "thick wavy-straight dark hair",
  },
  {
    slug: "buzz-cut",
    hairstyleId: "hs-buzz-cut",
    name: "Buzz Cut",
    description:
      "Uniform ultra-short clipper cut close to the scalp with a sharp edge-up lineup and smooth low fade.",
    modelPersona: "Confident Black man in his late 20s with a neatly lined beard wearing a charcoal crewneck",
    hairTexture: "short natural coily hair",
  },
  {
    slug: "crew-cut",
    hairstyleId: "hs-crew-cut",
    name: "Crew Cut",
    description:
      "Classic short athletic cut slightly longer at the front hairline and tapered shorter toward the crown.",
    modelPersona: "Mediterranean man in his early 30s with light stubble wearing a dark olive polo shirt",
    hairTexture: "straight dark hair",
  },
  {
    slug: "ivy-league",
    hairstyleId: "hs-ivy-league",
    name: "Ivy League",
    description:
      "Polished short haircut with enough front length to comb cleanly to the side and tidy scissor-tapered sides.",
    modelPersona: "East Asian man in his late 20s wearing a crisp dark charcoal collared overshirt",
    hairTexture: "straight black hair with natural sheen",
  },
  {
    slug: "quiff",
    hairstyleId: "hs-quiff",
    name: "Quiff",
    description:
      "Relaxed, textured volume lifted forward and upward at the front hairline with neatly tapered sides.",
    modelPersona: "Caucasian man in his late 20s with light stubble wearing a dark heather gray henley",
    hairTexture: "medium wavy brown hair",
  },
  {
    slug: "burst-fade",
    hairstyleId: "hs-burst-fade",
    name: "Burst Fade",
    description:
      "Semicircle burst fade radiating cleanly around the ear while preserving textured volume on top and at the nape.",
    modelPersona: "Mixed-heritage man in his mid 20s wearing a dark olive minimalist zip jacket",
    hairTexture: "loose curly dark brown hair",
  },
  {
    slug: "pompadour",
    hairstyleId: "hs-pompadour",
    name: "Pompadour",
    description:
      "Sculpted height swept up and back from the forehead with clean tapered sides.",
    modelPersona: "Latino man in his early 30s with a neat mustache and stubble wearing a tailored dark jacket",
    hairTexture: "thick straight-wavy black hair",
  },
  {
    slug: "slick-back",
    hairstyleId: "hs-slick-back",
    name: "Slick Back",
    description:
      "Medium-length top hair swept smoothly straight back off the forehead with tapered sides.",
    modelPersona: "Italian man in his early 30s wearing a minimalist black turtleneck",
    hairTexture: "smooth straight dark brown hair",
  },
  {
    slug: "messy-fringe",
    hairstyleId: "hs-messy-fringe",
    name: "Messy Fringe",
    description:
      "Piecey, effortless forward layers falling lightly across the mid-forehead with soft tapered sides.",
    modelPersona: "Young man in his early 20s wearing a charcoal knit sweater",
    hairTexture: "natural tousled wavy light-brown hair",
  },
  {
    slug: "curly-fringe",
    hairstyleId: "hs-curly-fringe",
    name: "Curly Fringe",
    description:
      "Defined natural curls worn forward over the forehead paired with neatly tapered temples and nape.",
    modelPersona: "North African / Middle Eastern man in his mid 20s wearing a dark charcoal tee",
    hairTexture: "defined 3B/3C natural curls",
  },
  {
    slug: "classic-side-part",
    hairstyleId: "hs-classic-side-part",
    name: "Side Part",
    description:
      "Enduring gentleman's cut with a clean diagonal side part and classic scissor-tapered sides.",
    modelPersona: "Man in his early 30s wearing a dark charcoal blazer over a black crew tee",
    hairTexture: "straight-to-wavy dark brown hair",
  },
  {
    slug: "two-block",
    hairstyleId: "hs-two-block",
    name: "Two Block",
    description:
      "Layered airy crown draping softly over shorter clipped lower sides and nape.",
    modelPersona: "Korean man in his mid 20s wearing a minimalist black mock-neck top",
    hairTexture: "soft straight black hair",
  },
  {
    slug: "wolf-cut",
    hairstyleId: "hs-wolf-cut",
    name: "Wolf Cut",
    description:
      "Choppy layered crown volume with a soft parted fringe and feathered shag layers tapering down the neck.",
    modelPersona: "Young man in his early 20s wearing a relaxed dark slate jacket",
    hairTexture: "medium wavy dark hair",
  },
  {
    slug: "modern-mullet",
    hairstyleId: "hs-modern-mullet",
    name: "Mullet",
    description:
      "Modern barbered mullet with textured volume on top, clean tapered temples around the ears, and layered back length.",
    modelPersona: "Australian/European man in his mid 20s wearing a vintage charcoal tee",
    hairTexture: "wavy textured brown hair",
  },
  {
    slug: "undercut",
    hairstyleId: "hs-undercut",
    name: "Undercut",
    description:
      "Disconnected haircut with longer swept-back top hair contrasting sharply against uniformly clipped short sides.",
    modelPersona: "Scandinavian man in his late 20s with short stubble wearing a dark charcoal shirt",
    hairTexture: "straight dark blonde-brown hair",
  },
  {
    slug: "long-layered-hair",
    hairstyleId: "hs-long-layered-hair",
    name: "Long Layered Hair",
    description:
      "Shoulder-length men's haircut with natural internal layers tucked cleanly behind the ears.",
    modelPersona: "South Asian man in his late 20s with light beard wearing a dark charcoal henley",
    hairTexture: "thick wavy black hair",
  },
];

export function buildReferenceHairstylePrompt(spec: ReferenceHairstyleSpec): string {
  return [
    `Photorealistic luxury men's barber studio portrait photograph clearly showcasing the "${spec.name}" men's haircut.`,
    `Haircut details: ${spec.description}`,
    `Model: ${spec.modelPersona}, featuring ${spec.hairTexture}.`,
    "Framing & Lighting: Chest-up three-quarter portrait with generous headroom so the entire top and sides of the haircut are clearly visible. Soft warm directional key light with subtle copper rim light against a deep matte charcoal studio background (#181715).",
    "Photography: Shot on 85mm lens, shallow depth of field, authentic natural skin pores and realistic individual hair strands. Zero text, zero watermarks, zero logos.",
  ].join(" ");
}
