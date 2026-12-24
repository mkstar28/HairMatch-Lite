import crypto from "crypto";
import { ALLOWED_IMAGE_MIME_TYPES } from "@/config/ai";

export interface ImageValidationResult {
  valid: boolean;
  errorCode?: "invalid_type" | "file_too_large" | "empty_file" | "corrupt_header";
  detectedMime?: "image/jpeg" | "image/png" | "image/webp";
  sizeBytes?: number;
}

export function isAllowedMimeType(mimeType: string): boolean {
  const normalized = mimeType.toLowerCase().trim();
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(normalized);
}

/**
 * Inspects magic bytes on the server to ensure the uploaded buffer
 * genuinely matches JPEG, PNG, or WebP regardless of filename extension.
 */
export function detectImageMagicBytes(
  buffer: Uint8Array
): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export function validateUploadedImageBuffer(
  buffer: Uint8Array,
  declaredMimeType: string,
  maxSizeMb: number
): ImageValidationResult {
  if (!buffer || buffer.length === 0) {
    return { valid: false, errorCode: "empty_file" };
  }

  const maxBytes = maxSizeMb * 1024 * 1024;
  if (buffer.length > maxBytes) {
    return { valid: false, errorCode: "file_too_large" };
  }

  if (declaredMimeType && !isAllowedMimeType(declaredMimeType)) {
    return { valid: false, errorCode: "invalid_type" };
  }

  const detectedMime = detectImageMagicBytes(buffer);
  if (!detectedMime) {
    return { valid: false, errorCode: "corrupt_header" };
  }

  return {
    valid: true,
    detectedMime,
    sizeBytes: buffer.length,
  };
}

export function computePhotoSha256(buffer: Uint8Array): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}
