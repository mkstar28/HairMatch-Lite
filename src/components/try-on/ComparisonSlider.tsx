"use client";

import React, { useRef, useState } from "react";
import { Download, Info, MoveHorizontal, Trash2 } from "lucide-react";

interface ComparisonSliderProps {
  originalUrl: string;
  previewUrl: string;
  hairstyleName: string;
  originalLabel: string;
  aiPreviewLabel: string;
  downloadLabel: string;
  deleteLabel: string;
  disclaimer: string;
  isDemo?: boolean;
  onDownload: () => void;
  onDelete: () => void;
  deleting?: boolean;
}

export function ComparisonSlider({
  originalUrl,
  previewUrl,
  hairstyleName,
  originalLabel,
  aiPreviewLabel,
  downloadLabel,
  deleteLabel,
  disclaimer,
  isDemo = false,
  onDownload,
  onDelete,
  deleting = false,
}: ComparisonSliderProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(0, Math.min(100, Math.round(pct))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((p) => Math.max(0, p - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((p) => Math.min(100, p + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setPosition(100);
    }
  };

  return (
    <div data-testid="comparison-slider-wrapper" className="space-y-4">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mx-auto aspect-square w-full max-w-xl touch-none select-none overflow-hidden rounded-3xl border border-charcoal-800 bg-charcoal-950 shadow-xl"
      >
        {/* Right side: AI Preview (base layer) */}
        <img
          src={previewUrl}
          alt={`${hairstyleName} — ${aiPreviewLabel}`}
          draggable={false}
          className="h-full w-full object-cover"
        />

        {/* Left side: Original Selfie (clipped by slider position) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={originalUrl}
            alt={originalLabel}
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-charcoal-950/85 px-3 py-1 text-xs font-semibold text-cream-50 backdrop-blur-sm">
          {originalLabel}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-gold-500/95 px-3 py-1 text-xs font-semibold text-charcoal-950 backdrop-blur-sm">
          {isDemo ? `${aiPreviewLabel} (Demo)` : aiPreviewLabel}
        </span>

        {/* Draggable Divider + Accessible Slider Handle */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after hairstyle comparison slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={position}
          data-testid="comparison-slider-handle"
          onKeyDown={handleKeyDown}
          style={{ left: `${position}%` }}
          className="absolute bottom-0 top-0 z-20 -ml-0.5 w-1 cursor-ew-resize bg-gold-400 shadow-[0_0_12px_rgba(0,0,0,0.6)] focus:outline-none"
        >
          <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold-400 bg-charcoal-950 text-gold-300 shadow-lg">
            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onDownload}
          data-testid="download-preview-btn"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-charcoal-950 px-5 py-3 text-sm font-semibold text-cream-50 transition hover:bg-charcoal-800"
        >
          <Download className="h-4 w-4 text-gold-400" aria-hidden="true" />
          <span>{downloadLabel}</span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          data-testid="delete-images-btn"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>{deleteLabel}</span>
        </button>
      </div>

      {/* Disclaimer */}
      <div className="mx-auto flex max-w-xl items-start gap-2.5 rounded-2xl border border-cream-200 bg-cream-100/80 p-4 text-xs leading-relaxed text-stone-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
        <p>{disclaimer}</p>
      </div>
    </div>
  );
}
