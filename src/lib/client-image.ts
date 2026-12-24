import { ALLOWED_IMAGE_MIME_TYPES } from "@/config/ai";

export interface ProcessedSelfie {
  blob: Blob;
  previewDataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export function validateClientImageFile(
  file: File,
  maxSizeMb = 5
): { valid: true } | { valid: false; reason: "invalid_type" | "file_too_large" } {
  const mime = file.type.toLowerCase().trim();
  const allowed = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
  if (!allowed) {
    return { valid: false, reason: "invalid_type" };
  }
  if (file.size > maxSizeMb * 1024 * 1024 || file.size === 0) {
    return { valid: false, reason: "file_too_large" };
  }
  return { valid: true };
}

/**
 * Resizes an image to max 1024px on its longest side and re-encodes via
 * HTML5 Canvas, which strips all EXIF metadata (location, device, timestamps).
 */
export async function stripExifAndCompressImage(
  file: File,
  maxDimension = 1024
): Promise<ProcessedSelfie> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not decode image"));
      image.src = objectUrl;
    });

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height / width) * maxDimension);
        width = maxDimension;
      } else {
        width = Math.round((width / height) * maxDimension);
        height = maxDimension;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable");
    }

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Compression failed"))),
        "image/jpeg",
        0.88
      );
    });

    const previewDataUrl = canvas.toDataURL("image/jpeg", 0.88);
    return {
      blob,
      previewDataUrl,
      width,
      height,
      sizeBytes: blob.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Creates a clearly labeled local Demo Mode sample image so users can test
 * the comparison slider without calling any paid AI API.
 */
export async function createDemoPreviewDataUrl(
  originalDataUrl: string,
  hairstyleName: string
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image"));
    image.src = originalDataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return originalDataUrl;

  ctx.filter = "contrast(1.06) saturate(1.08)";
  ctx.drawImage(img, 0, 0);
  ctx.filter = "none";

  const barHeight = Math.max(44, Math.round(canvas.height * 0.08));
  ctx.fillStyle = "rgba(20, 19, 17, 0.82)";
  ctx.fillRect(0, canvas.height - barHeight, canvas.width, barHeight);

  ctx.fillStyle = "#e0be86";
  ctx.font = `600 ${Math.max(14, Math.round(barHeight * 0.36))}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `DEMO MODE SAMPLE • ${hairstyleName}`,
    canvas.width / 2,
    canvas.height - barHeight / 2
  );

  return canvas.toDataURL("image/jpeg", 0.9);
}
