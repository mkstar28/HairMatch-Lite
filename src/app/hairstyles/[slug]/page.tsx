import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HairstyleDetailClient } from "@/components/hairstyles/HairstyleDetailClient";
import {
  getHairstyleBySlug,
  getRelatedHairstyles,
  HAIRSTYLES,
} from "@/data/hairstyles";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return HAIRSTYLES.map((style) => ({ slug: style.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const hairstyle = getHairstyleBySlug(slug);
  if (!hairstyle) {
    return { title: "Hairstyle Not Found" };
  }

  return {
    title: `${hairstyle.name} — Haircut Guide & Barber Instructions`,
    description: `${hairstyle.description.en} Suitable for ${hairstyle.suitableFaceShapes.join(", ")} face shapes and ${hairstyle.suitableHairTypes.join(", ")} hair.`,
    alternates: {
      canonical: `/hairstyles/${hairstyle.slug}`,
    },
    openGraph: {
      title: `${hairstyle.name} — HairMatch Lite`,
      description: hairstyle.description.en,
      url: `/hairstyles/${hairstyle.slug}`,
      images: [
        {
          url: hairstyle.imagePath,
          alt: hairstyle.imageAlt,
        },
      ],
    },
  };
}

export default async function HairstyleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const hairstyle = getHairstyleBySlug(slug);
  if (!hairstyle) {
    notFound();
  }

  const related = getRelatedHairstyles(hairstyle);

  return <HairstyleDetailClient hairstyle={hairstyle} related={related} />;
}
