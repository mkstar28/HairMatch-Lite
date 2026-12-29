import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import { HairstyleCard } from "@/components/hairstyles/HairstyleCard";
import { HairstyleDetailClient } from "@/components/hairstyles/HairstyleDetailClient";
import { siteConfig } from "@/config/site";
import {
  getHairstyleBySlug,
  getRelatedHairstyles,
  HAIRSTYLES,
} from "@/data/hairstyles";
import {
  getCollectionBySlug,
  getHairstylesForCollection,
  HAIRSTYLE_COLLECTIONS,
} from "@/data/hairstyles/collections";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return [
    ...HAIRSTYLES.map((style) => ({ slug: style.slug })),
    ...HAIRSTYLE_COLLECTIONS.map((col) => ({ slug: col.slug })),
  ];
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const hairstyle = getHairstyleBySlug(slug);
  if (hairstyle) {
    const canonicalPath = `/hairstyles/${hairstyle.slug}`;
    const absoluteImage = `${siteConfig.url}${hairstyle.imagePath}`;
    const seoTitle = `${hairstyle.name} — Men's Haircut Guide & Barber Instructions`;
    const seoDesc = `${hairstyle.description.en} Suitable for ${hairstyle.suitableFaceShapes.join(", ")} face shapes and ${hairstyle.suitableHairTypes.join(", ")} hair.`;

    return {
      title: seoTitle,
      description: seoDesc,
      alternates: { canonical: canonicalPath },
      openGraph: {
        type: "article",
        title: `${hairstyle.name} — ${siteConfig.name}`,
        description: seoDesc,
        url: `${siteConfig.url}${canonicalPath}`,
        images: [
          {
            url: absoluteImage,
            width: 600,
            height: 800,
            alt: hairstyle.imageAlt,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${hairstyle.name} — ${siteConfig.name}`,
        description: seoDesc,
        images: [absoluteImage],
      },
    };
  }

  const collection = getCollectionBySlug(slug);
  if (collection) {
    const canonicalPath = `/hairstyles/${collection.slug}`;
    const firstImg = `${siteConfig.url}${collection.featuredImagePaths[0] || "/images/hero-editorial.jpg"}`;
    return {
      title: collection.seoTitle,
      description: collection.description,
      alternates: { canonical: canonicalPath },
      openGraph: {
        type: "website",
        title: `${collection.seoTitle} | ${siteConfig.name}`,
        description: collection.description,
        url: `${siteConfig.url}${canonicalPath}`,
        images: [{ url: firstImg, alt: collection.title }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${collection.seoTitle} | ${siteConfig.name}`,
        description: collection.description,
        images: [firstImg],
      },
    };
  }

  return { title: "Hairstyle Not Found" };
}

export default async function HairstyleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const hairstyle = getHairstyleBySlug(slug);

  if (hairstyle) {
    const related = getRelatedHairstyles(hairstyle);
    const pageUrl = `${siteConfig.url}/hairstyles/${hairstyle.slug}`;
    const primaryImageUrl = `${siteConfig.url}${hairstyle.gallery?.front || hairstyle.imagePath}`;

    const galleryImageObjects = [
      { url: primaryImageUrl, label: "Front View" },
      hairstyle.gallery?.left
        ? { url: `${siteConfig.url}${hairstyle.gallery.left}`, label: "Left-Side View" }
        : null,
      hairstyle.gallery?.right
        ? { url: `${siteConfig.url}${hairstyle.gallery.right}`, label: "Right-Side View" }
        : null,
      hairstyle.gallery?.back
        ? { url: `${siteConfig.url}${hairstyle.gallery.back}`, label: "Back View" }
        : null,
    ]
      .filter((item): item is { url: string; label: string } => Boolean(item))
      .map((item, idx) => ({
        "@type": "ImageObject",
        "@id": `${pageUrl}#image-${idx}`,
        url: item.url,
        contentUrl: item.url,
        name: `${hairstyle.name} — ${item.label}`,
        caption: `${hairstyle.name} men's haircut (${item.label}) — ${hairstyle.description.en}`,
        representativeOfPage: idx === 0,
      }));

    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": pageUrl,
          url: pageUrl,
          name: `${hairstyle.name} — ${siteConfig.name}`,
          description: hairstyle.description.en,
          primaryImageOfPage: {
            "@id": `${pageUrl}#image-0`,
          },
          image: galleryImageObjects,
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: `${siteConfig.url}/`,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Explore Hairstyles",
                item: `${siteConfig.url}/hairstyles`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: hairstyle.name,
                item: pageUrl,
              },
            ],
          },
        },
      ],
    };

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <HairstyleDetailClient hairstyle={hairstyle} related={related} />
      </>
    );
  }

  const collection = getCollectionBySlug(slug);
  if (collection) {
    const items = getHairstylesForCollection(collection);
    const pageUrl = `${siteConfig.url}/hairstyles/${collection.slug}`;
    const primaryImageUrl = `${siteConfig.url}${collection.featuredImagePaths[0] || "/images/hero-editorial.jpg"}`;

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": pageUrl,
      url: pageUrl,
      name: collection.title,
      description: collection.description,
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: primaryImageUrl,
        contentUrl: primaryImageUrl,
        name: collection.title,
        representativeOfPage: true,
      },
    };

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-stone-500 sm:text-sm"
          >
            <Link href="/" className="hover:text-charcoal-950">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link href="/hairstyles" className="hover:text-charcoal-950">
              Explore Hairstyles
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span aria-current="page" className="font-medium text-charcoal-950">
              {collection.title}
            </span>
          </nav>

          <div className="flex flex-col justify-between gap-4 border-b border-cream-200 pb-8 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl lg:text-5xl">
                {collection.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                {collection.description}
              </p>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-stone-600 sm:text-sm">
                {collection.guideNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>

            <Link
              href="/quiz"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-charcoal-950 shadow-sm hover:bg-gold-400"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Find My Hairstyle</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <h2 className="mt-8 font-display text-xl font-bold text-charcoal-950 sm:text-2xl">
            {items.length} Hairstyles &amp; Barber Reference Photos
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((style, idx) => (
              <HairstyleCard key={style.id} hairstyle={style} priority={idx < 4} />
            ))}
          </div>

          <section
            aria-label="More hairstyle guides"
            className="mt-14 rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="font-display text-xl font-bold text-charcoal-950">
              Explore More Men&apos;s Hairstyle Guides
            </h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {HAIRSTYLE_COLLECTIONS.filter((c) => c.slug !== collection.slug).map(
                (col) => (
                  <Link
                    key={col.slug}
                    href={`/hairstyles/${col.slug}`}
                    className="rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2 text-xs font-semibold text-charcoal-900 transition hover:border-gold-400 hover:bg-gold-50 sm:text-sm"
                  >
                    {col.title}
                  </Link>
                )
              )}
              <Link
                href="/virtual-try-on"
                className="rounded-xl border border-gold-300 bg-gold-50 px-3.5 py-2 text-xs font-semibold text-charcoal-950 transition hover:bg-gold-100 sm:text-sm"
              >
                AI Hairstyle Try-On
              </Link>
            </div>
          </section>
        </div>
      </>
    );
  }

  notFound();
}
