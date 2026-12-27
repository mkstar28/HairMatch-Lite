import {
  buildReferenceHairstylePrompt,
  type ReferenceHairstyleSpec,
} from "@/data/hairstyles/reference-specs";

export interface GeminiImageGenerationResult {
  ok: boolean;
  imageBuffer?: Buffer;
  mimeType?: string;
  modelUsed: string;
  errorCode?: string;
  message?: string;
}

export function getGeminiReferenceConfig() {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GEMINI_API_KEY ||
    ""
  ).trim();
  const model = (
    process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image"
  ).trim();

  return {
    apiKey,
    model,
    isConfigured: Boolean(apiKey),
  };
}

/**
 * Generates a single photorealistic men's hairstyle reference image via
 * Google Gemini Nano Banana (`gemini-3.1-flash-image` by default).
 * Runs strictly on the server. Never returns mock images or fake success.
 */
export async function generateGeminiHairstyleReference(
  spec: ReferenceHairstyleSpec
): Promise<GeminiImageGenerationResult> {
  const { apiKey, model, isConfigured } = getGeminiReferenceConfig();

  if (!isConfigured) {
    return {
      ok: false,
      modelUsed: model,
      errorCode: "gemini_not_configured",
      message:
        "GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in .env.local or Vercel Environment Variables.",
    };
  }

  const prompt = buildReferenceHairstylePrompt(spec);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
          imageConfig: {
            aspectRatio: "3:4",
          },
        },
      }),
    });

    if (!response.ok) {
      let apiMessage = `Gemini API returned HTTP ${response.status}.`;
      let errorCode = `gemini_http_${response.status}`;

      try {
        const errJson = (await response.json()) as {
          error?: { message?: string; status?: string };
        };
        if (errJson?.error?.message) {
          apiMessage = errJson.error.message;
        }
        if (response.status === 401 || response.status === 403) {
          errorCode = "gemini_auth_or_billing_error";
        } else if (response.status === 429) {
          errorCode = "gemini_quota_or_billing_exhausted";
        } else if (response.status === 404) {
          errorCode = "gemini_model_unavailable";
        }
      } catch {
        // Ignore non-JSON error body
      }

      return {
        ok: false,
        modelUsed: model,
        errorCode,
        message: apiMessage,
      };
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            inlineData?: { mimeType?: string; data?: string };
            inline_data?: { mime_type?: string; data?: string };
          }>;
        };
      }>;
    };

    const parts = data.candidates?.[0]?.content?.parts ?? [];
    for (const part of parts) {
      const inline = part.inlineData || part.inline_data;
      const b64 = inline?.data;
      const mime =
        (part.inlineData?.mimeType || part.inline_data?.mime_type) ?? "image/png";

      if (b64) {
        return {
          ok: true,
          imageBuffer: Buffer.from(b64, "base64"),
          mimeType: mime,
          modelUsed: model,
        };
      }
    }

    return {
      ok: false,
      modelUsed: model,
      errorCode: "gemini_no_image_returned",
      message: "Gemini API responded without image data.",
    };
  } catch {
    return {
      ok: false,
      modelUsed: model,
      errorCode: "gemini_network_error",
      message: "Network error while contacting Google Gemini API.",
    };
  }
}
