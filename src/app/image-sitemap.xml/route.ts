import { siteConfig } from "@/config/site";
import { HAIRSTYLES } from "@/data/hairstyles";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const base = siteConfig.url.replace(/\/+$/, "");

  const urlEntries = HAIRSTYLES.map((style) => {
    const pageUrl = `${base}/hairstyles/${style.slug}`;
    const candidateImages = [
      {
        path: style.gallery?.front || style.imagePath,
        title: `${style.name} — Men's Haircut Reference`,
        caption: `${style.imageAlt}. ${style.description.en}`,
      },
      style.gallery?.left
        ? {
            path: style.gallery.left,
            title: `${style.name} — Left-Side View`,
            caption: `Left-side profile view of the ${style.name} men's haircut.`,
          }
        : null,
      style.gallery?.right
        ? {
            path: style.gallery.right,
            title: `${style.name} — Right-Side View`,
            caption: `Right-side profile view of the ${style.name} men's haircut.`,
          }
        : null,
      style.gallery?.back
        ? {
            path: style.gallery.back,
            title: `${style.name} — Back View`,
            caption: `Back view of the ${style.name} men's haircut.`,
          }
        : null,
    ].filter(
      (
        img
      ): img is { path: string; title: string; caption: string } =>
        Boolean(img && img.path && !img.path.endsWith(".svg"))
    );

    const seenPaths = new Set<string>();
    const uniqueImages = candidateImages.filter((img) => {
      if (seenPaths.has(img.path)) return false;
      seenPaths.add(img.path);
      return true;
    });

    const imageTags = uniqueImages
      .map(
        (img) => `    <image:image>
      <image:loc>${escapeXml(`${base}${img.path}`)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`
      )
      .join("\n");

    return `  <url>
    <loc>${escapeXml(pageUrl)}</loc>
${imageTags}
  </url>`;
  }).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlEntries}
</urlset>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
