import { NextResponse } from "next/server";
import { getHairstyleBySlug } from "@/data/hairstyles";
import { resolveHairstyleImage } from "@/lib/hairstyle-images";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") || "";

  const hairstyle = getHairstyleBySlug(slug);
  if (!hairstyle) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const resolved = await resolveHairstyleImage(hairstyle);
  return NextResponse.json(resolved, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
