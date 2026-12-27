"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import type { SourcedHairstyleImage } from "@/lib/hairstyle-images";
import { cn } from "@/lib/utils";
import type { Hairstyle } from "@/types/hairstyle";

interface HairstyleImageProps {
  hairstyle: Hairstyle;
  priority?: boolean;
  sizes?: string;
  className?: string;
  showAttribution?: boolean;
}

const clientImageCache = new Map<string, SourcedHairstyleImage>();

export function HairstyleImage({
  hairstyle,
  priority = false,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  className,
  showAttribution = false,
}: HairstyleImageProps) {
  const isSvgPlaceholder = hairstyle.imagePath.endsWith(".svg");
  const [resolved, setResolved] = useState<SourcedHairstyleImage | null>(
    () => clientImageCache.get(hairstyle.slug) ?? null
  );
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    if (!isSvgPlaceholder) return;
    if (clientImageCache.has(hairstyle.slug)) {
      setResolved(clientImageCache.get(hairstyle.slug)!);
      return;
    }

    let cancelled = false;
    fetch(`/api/hairstyles/images?slug=${encodeURIComponent(hairstyle.slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: SourcedHairstyleImage | null) => {
        if (!cancelled && data && data.imageUrl) {
          clientImageCache.set(hairstyle.slug, data);
          setResolved(data);
        }
      })
      .catch(() => {
        // Keep local SVG fallback silently
      });

    return () => {
      cancelled = true;
    };
  }, [hairstyle.slug, isSvgPlaceholder]);

  const activeSrc =
    errored || !resolved ? hairstyle.imagePath : resolved.imageUrl;
  const isRemote = activeSrc.startsWith("http");

  return (
    <div className="relative h-full w-full bg-charcoal-900">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-charcoal-800"
        />
      )}
      <Image
        src={activeSrc}
        alt={hairstyle.imageAlt}
        fill
        priority={priority}
        unoptimized={activeSrc.endsWith(".svg") || isRemote}
        sizes={sizes}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setErrored(true);
          setLoaded(true);
        }}
        className={cn(
          "object-cover object-top transition-opacity duration-300",
          loaded ? "opacity-100" : "opacity-0",
          className
        )}
      />

      {showAttribution &&
        resolved &&
        !resolved.isFallback &&
        resolved.photographerName && (
          <div className="absolute bottom-2 left-2 right-2 rounded-lg bg-charcoal-950/75 px-2.5 py-1 text-[10px] text-cream-200 backdrop-blur-sm">
            Photo by{" "}
            {resolved.photographerUrl ? (
              <a
                href={resolved.photographerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-gold-300"
              >
                {resolved.photographerName}
              </a>
            ) : (
              resolved.photographerName
            )}{" "}
            on{" "}
            {resolved.sourceUrl ? (
              <a
                href={resolved.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-gold-300"
              >
                {resolved.sourceName}
              </a>
            ) : (
              resolved.sourceName
            )}
          </div>
        )}
    </div>
  );
}
