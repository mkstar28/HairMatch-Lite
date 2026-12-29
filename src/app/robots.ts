import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/hairstyles/", "/images/"],
        disallow: [
          "/recommendations",
          "/favorites",
          "/admin/",
          "/api/",
          "/auth/",
          "/login",
          "/customer/",
          "/barber/",
        ],
      },
    ],
    sitemap: [
      `${siteConfig.url}/sitemap.xml`,
      `${siteConfig.url}/image-sitemap.xml`,
    ],
  };
}
