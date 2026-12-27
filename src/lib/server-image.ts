import sharp from "sharp";

export interface PreparedTryOnImage {
  buffer: Buffer;
  mimeType: "image/jpeg" | "image/png";
  width: number;
  height: number;
  outputWidth: number;
  outputHeight: number;
}

function roundToMultipleOf8(n: number, minVal = 256, maxVal = 512): number {
  const clamped = Math.max(minVal, Math.min(maxVal, n));
  return Math.max(minVal, Math.floor(clamped / 8) * 8);
}

/**
 * Normalizes and resizes an uploaded photo on the server using sharp:
 * - Auto-rotates based on EXIF and strips all metadata
 * - Ensures input dimensions are strictly smaller than 512x512 (max 496px)
 *   as required by Cloudflare @cf/black-forest-labs/flux-2-klein-4b
 * - Preserves aspect ratio
 */
export async function prepareImageForAiEdit(
  inputBuffer: Buffer
): Promise<PreparedTryOnImage> {
  const image = sharp(inputBuffer).rotate();
  const meta = await image.metadata();
  const origW = meta.width || 496;
  const origH = meta.height || 496;

  // Target strictly < 512x512 (max 496 on longest side)
  const maxInputDim = 496;
  let targetW = origW;
  let targetH = origH;

  if (origW >= 512 || origH >= 512) {
    if (origW >= origH) {
      targetW = maxInputDim;
      targetH = Math.max(64, Math.round((origH / origW) * maxInputDim));
    } else {
      targetH = maxInputDim;
      targetW = Math.max(64, Math.round((origW / origH) * maxInputDim));
    }
  }

  const resizedBuffer = await image
    .resize({
      width: targetW,
      height: targetH,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 90 })
    .toBuffer();

  const outMeta = await sharp(resizedBuffer).metadata();
  const finalW = outMeta.width || targetW;
  const finalH = outMeta.height || targetH;

  // Output dimensions rounded to multiples of 8 (up to 768 for clean portrait output)
  const scale = 512 / Math.max(finalW, finalH);
  const outputWidth = roundToMultipleOf8(Math.round(finalW * scale), 256, 768);
  const outputHeight = roundToMultipleOf8(Math.round(finalH * scale), 256, 768);

  return {
    buffer: resizedBuffer,
    mimeType: "image/jpeg",
    width: finalW,
    height: finalH,
    outputWidth,
    outputHeight,
  };
}
