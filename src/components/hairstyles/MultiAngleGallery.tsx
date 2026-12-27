"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  CameraOff,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Rotate3d,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Hairstyle } from "@/types/hairstyle";

type AngleKey = "front" | "left" | "right" | "back";

interface AngleSlot {
  key: AngleKey;
  label: string;
  src: string | null;
}

interface MultiAngleGalleryProps {
  hairstyle: Hairstyle;
}

export function MultiAngleGallery({ hairstyle }: MultiAngleGalleryProps) {
  const angles: AngleSlot[] = useMemo(
    () => [
      {
        key: "front",
        label: "Front View",
        src: hairstyle.gallery?.front || hairstyle.imagePath,
      },
      {
        key: "left",
        label: "Left-Side View",
        src: hairstyle.gallery?.left || null,
      },
      {
        key: "right",
        label: "Right-Side View",
        src: hairstyle.gallery?.right || null,
      },
      {
        key: "back",
        label: "Back View",
        src: hairstyle.gallery?.back || null,
      },
    ],
    [hairstyle]
  );

  const rotationFrames = hairstyle.gallery?.rotationFrames ?? [];
  const has360Frames = rotationFrames.length >= 8;

  const [activeIdx, setActiveIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [loadedSrcs, setLoadedSrcs] = useState<Record<string, boolean>>({});
  const [erroredSrcs, setErroredSrcs] = useState<Record<string, boolean>>({});

  // 360-frame horizontal drag state (activated when 8-16 frames are provided)
  const [mode360, setMode360] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowLeft" && !mode360) {
        setActiveIdx((i) => (i - 1 + angles.length) % angles.length);
      } else if (e.key === "ArrowRight" && !mode360) {
        setActiveIdx((i) => (i + 1) % angles.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [angles.length, mode360]);

  const currentAngle = angles[activeIdx];
  const current360Src = has360Frames ? rotationFrames[frameIdx] : null;
  const activeSrc = mode360 && current360Src ? current360Src : currentAngle.src;

  const goPrev = () => setActiveIdx((i) => (i - 1 + angles.length) % angles.length);
  const goNext = () => setActiveIdx((i) => (i + 1) % angles.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || mode360) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goPrev();
      else goNext();
    }
    touchStartX.current = null;
  };

  const handle360PointerDown = (e: React.PointerEvent) => {
    if (!mode360 || !has360Frames) return;
    dragStartX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handle360PointerMove = (e: React.PointerEvent) => {
    if (!mode360 || !has360Frames || dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    if (Math.abs(delta) >= 18) {
      const step = delta > 0 ? 1 : -1;
      setFrameIdx(
        (f) => (f + step + rotationFrames.length) % rotationFrames.length
      );
      dragStartX.current = e.clientX;
    }
  };

  const handle360PointerUp = () => {
    dragStartX.current = null;
  };

  const renderViewer = (isModal: boolean) => (
    <figure className="m-0">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onPointerDown={handle360PointerDown}
        onPointerMove={handle360PointerMove}
        onPointerUp={handle360PointerUp}
        className={cn(
          "relative w-full overflow-hidden rounded-3xl border border-cream-200 bg-charcoal-900 shadow-lg select-none",
          isModal ? "mx-auto aspect-[3/4] max-h-[82vh] max-w-xl" : "aspect-[3/4]",
          mode360 && has360Frames && "cursor-grab active:cursor-grabbing"
        )}
      >
        {activeSrc && !erroredSrcs[activeSrc] ? (
          <>
            {!loadedSrcs[activeSrc] && (
              <div
                aria-hidden="true"
                className="absolute inset-0 animate-pulse bg-charcoal-800"
              />
            )}
            <Image
              src={activeSrc}
              alt={`${hairstyle.name} men's haircut — ${mode360 ? `Frame ${frameIdx + 1}` : currentAngle.label}`}
              title={`${hairstyle.name} (${mode360 ? `Frame ${frameIdx + 1}` : currentAngle.label})`}
              fill
              priority={activeIdx === 0}
              sizes={isModal ? "90vw" : "(max-width: 1024px) 100vw, 42vw"}
              onLoad={() =>
                setLoadedSrcs((prev) => ({ ...prev, [activeSrc]: true }))
              }
              onError={() =>
                setErroredSrcs((prev) => ({ ...prev, [activeSrc]: true }))
              }
              className={cn(
                "object-cover object-top transition-opacity duration-300",
                loadedSrcs[activeSrc] ? "opacity-100" : "opacity-0"
              )}
            />
          </>
        ) : (
        <div
          data-testid={`angle-unavailable-${currentAngle.key}`}
          className="flex h-full flex-col items-center justify-center px-6 text-center text-stone-400"
        >
          <CameraOff className="h-10 w-10 text-gold-400/70" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-cream-100">
            {currentAngle.label} Not Yet Available
          </p>
          <p className="mt-1 max-w-xs text-xs text-stone-400">
            This angle has not been photographed yet. Use the Front View or
            other available thumbnails below.
          </p>
        </div>
      )}

      {/* View Label Badge */}
      <span
        data-testid="gallery-active-label"
        className="pointer-events-none absolute left-3 top-3 rounded-full bg-charcoal-950/85 px-3 py-1 text-xs font-semibold text-gold-300 backdrop-blur-sm"
      >
        {mode360 && has360Frames
          ? `360° Frame ${frameIdx + 1} / ${rotationFrames.length} (Drag)`
          : currentAngle.label}
      </span>

      {/* Fullscreen Toggle */}
      {!isModal && (
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          aria-label="Open fullscreen viewer"
          data-testid="gallery-fullscreen-btn"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-charcoal-950/70 text-cream-50 backdrop-blur-sm transition hover:border-gold-400"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {/* Prev / Next Controls */}
      {!mode360 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous angle"
            data-testid="gallery-prev-btn"
            className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-charcoal-950/70 text-cream-50 backdrop-blur-sm transition hover:border-gold-400"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next angle"
            data-testid="gallery-next-btn"
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-charcoal-950/70 text-cream-50 backdrop-blur-sm transition hover:border-gold-400"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      )}
      </div>
      {!isModal && (
        <figcaption className="mt-2 text-xs text-stone-500">
          {hairstyle.name} — {currentAngle.label} reference photograph
        </figcaption>
      )}
    </figure>
  );

  return (
    <div data-testid="multi-angle-gallery" className="space-y-3">
      {renderViewer(false)}

      {/* Thumbnail Navigation (Front, Left, Right, Back) */}
      <div className="grid grid-cols-4 gap-2">
        {angles.map((angle, idx) => {
          const selected = !mode360 && activeIdx === idx;
          return (
            <button
              key={angle.key}
              type="button"
              onClick={() => {
                setMode360(false);
                setActiveIdx(idx);
              }}
              data-testid={`gallery-thumb-${angle.key}`}
              className={cn(
                "flex flex-col items-center overflow-hidden rounded-xl border p-1.5 text-center transition",
                selected
                  ? "border-gold-500 bg-charcoal-950 text-gold-300 shadow-sm"
                  : "border-cream-200 bg-white text-charcoal-900 hover:border-gold-400"
              )}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-charcoal-900">
                {angle.src ? (
                  <Image
                    src={angle.src}
                    alt={`${hairstyle.name} ${angle.label}`}
                    fill
                    loading="lazy"
                    sizes="96px"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-stone-500">
                    <CameraOff className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}
              </div>
              <span className="mt-1 truncate text-[10px] font-semibold">
                {angle.label.replace(" View", "")}
              </span>
            </button>
          );
        })}
      </div>

      {/* 360-Degree Frame Viewer Control / Architecture Status */}
      {has360Frames ? (
        <button
          type="button"
          onClick={() => setMode360((m) => !m)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gold-400/60 bg-gold-300/15 px-3 py-2 text-xs font-semibold text-charcoal-950 hover:bg-gold-300/25"
        >
          <Rotate3d className="h-4 w-4 text-gold-600" aria-hidden="true" />
          <span>
            {mode360
              ? "Exit 360° Drag View"
              : `Enter 360° Frame View (${rotationFrames.length} frames)`}
          </span>
        </button>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-50 px-3 py-2 text-[11px] text-stone-600">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Rotate3d className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            360° Frame Viewer (8–16 frames)
          </span>
          <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
            Ready for frames
          </span>
        </div>
      )}

      {/* Fullscreen Modal */}
      {fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${hairstyle.name} fullscreen gallery`}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-charcoal-950/95 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            aria-label="Close fullscreen viewer"
            className="mb-3 ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-charcoal-700 bg-charcoal-900 text-cream-50 hover:border-gold-400"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="w-full max-w-xl">{renderViewer(true)}</div>
        </div>
      )}
    </div>
  );
}
