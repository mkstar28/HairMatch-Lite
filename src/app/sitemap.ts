import type { HAIRSTYLE_COLLECTIONS as _ } from "@/data/hairstyles/collections";
import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { HAIRSTYLES } from "@/data/hairstyles";
import { HAIRSTYLE_COLLECTIONS } from "@/data/hairstyles/collections";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
      images: [`${base}/images/hero-editorial.jpg`],
    },
    {
      url: `${base}/hairstyles`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/quiz`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/virtual-try-on`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/grooming-guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${base}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${base}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const collectionRoutes: MetadataRoute.Sitemap = HAIRSTYLE_COLLECTIONS.map(
    (col) => ({
      url: `${base}/hairstyles/${col.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
      images: col.featuredImagePaths.map((p) => `${base}${p}`),
    })
  );

  const hairstyleRoutes: MetadataRoute.Sitemap = HAIRSTYLES.map((style) => {
    const publicImages = [
      style.gallery?.front || style.imagePath,
      style.gallery?.left,
      style.gallery?.right,
      style.gallery?.back,
    ]
      .filter((p): p is string => Boolean(p) && !p!.endsWith(".svg"))
      .map((p) => `${base}${p}`);

    return {
      url: `${base}/hairstyles/${style.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
      images: publicImages,
    };
  });

  return [...staticRoutes, ...collectionRoutes, ...hairstyleRoutes];
}
