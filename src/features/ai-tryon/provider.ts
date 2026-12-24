import { getAiServerConfig } from "@/config/ai";
import type { Hairstyle } from "@/types/hairstyle";

export interface AiImageEditInput {
  imageBuffer: Buffer;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  hairstyle: Hairstyle;
}

export interface AiImageEditOutput {
  success: boolean;
  outputBuffer?: Buffer;
  outputMimeType?: string;
  providerName: string;
  modelName: string;
  actualCostInr: number;
  durationMs: number;
  errorCode?: string;
}

export interface AiImageEditingProvider {
  readonly providerName: string;
  readonly modelName: string;
  editHairstyle(input: AiImageEditInput): Promise<AiImageEditOutput>;
}

export function buildHairstyleEditPrompt(hairstyle: Hairstyle): string {
  return [
    `Edit ONLY the person's hairstyle in this photo to a realistic men's "${hairstyle.name}" haircut.`,
    `Style description: ${hairstyle.description.en}`,
    "Strict requirements:",
    "- Preserve the person's exact facial identity, eyes, nose, mouth, jawline, skin tone, and expression.",
    "- Keep the exact same background, lighting direction, head pose, and clothing.",
    "- Maintain natural hair texture, realistic hairline, and natural shadows.",
    "- Do not alter facial structure, add accessories, or change anything other than the hair.",
  ].join("\n");
}

/**
 * OpenAI Images Edits adapter (supports gpt-image-1 and compatible models).
 * Uses lowest acceptable resolution & low quality for cost efficiency.
 * Never logs image contents, base64 payloads, or API keys.
 */
export class OpenAiImageEditProvider implements AiImageEditingProvider {
  readonly providerName = "OpenAI Images";
  readonly modelName: string;
  private readonly apiKey: string;
  private readonly estimatedCostInr: number;

  constructor(apiKey: string, modelName: string, estimatedCostInr: number) {
    this.apiKey = apiKey;
    this.modelName = modelName;
    this.estimatedCostInr = estimatedCostInr;
  }

  async editHairstyle(input: AiImageEditInput): Promise<AiImageEditOutput> {
    const start = Date.now();
    try {
      const form = new FormData();
      const extension =
        input.mimeType === "image/png"
          ? "png"
          : input.mimeType === "image/webp"
            ? "webp"
            : "jpg";
      const blob = new Blob([new Uint8Array(input.imageBuffer)], {
        type: input.mimeType,
      });

      form.append("image", blob, `selfie.${extension}`);
      form.append("model", this.modelName);
      form.append("prompt", buildHairstyleEditPrompt(input.hairstyle));
      form.append("size", "1024x1024");
      if (this.modelName.startsWith("gpt-image")) {
        form.append("quality", "low");
      } else {
        form.append("response_format", "b64_json");
      }

      const response = await fetch("https://api.openai.com/v1/images/edits", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: form,
      });

      const durationMs = Date.now() - start;

      if (!response.ok) {
        return {
          success: false,
          providerName: this.providerName,
          modelName: this.modelName,
          actualCostInr: this.estimatedCostInr,
          durationMs,
          errorCode: `provider_http_${response.status}`,
        };
      }

      const json = (await response.json()) as {
        data?: Array<{ b64_json?: string; url?: string }>;
      };
      const first = json.data?.[0];

      if (first?.b64_json) {
        return {
          success: true,
          outputBuffer: Buffer.from(first.b64_json, "base64"),
          outputMimeType: "image/png",
          providerName: this.providerName,
          modelName: this.modelName,
          actualCostInr: this.estimatedCostInr,
          durationMs,
        };
      }

      if (first?.url) {
        const imgRes = await fetch(first.url);
        if (!imgRes.ok) {
          return {
            success: false,
            providerName: this.providerName,
            modelName: this.modelName,
            actualCostInr: this.estimatedCostInr,
            durationMs: Date.now() - start,
            errorCode: "provider_download_failed",
          };
        }
        const arrBuf = await imgRes.arrayBuffer();
        return {
          success: true,
          outputBuffer: Buffer.from(arrBuf),
          outputMimeType: imgRes.headers.get("content-type") || "image/png",
          providerName: this.providerName,
          modelName: this.modelName,
          actualCostInr: this.estimatedCostInr,
          durationMs: Date.now() - start,
        };
      }

      return {
        success: false,
        providerName: this.providerName,
        modelName: this.modelName,
        actualCostInr: this.estimatedCostInr,
        durationMs,
        errorCode: "provider_empty_response",
      };
    } catch {
      return {
        success: false,
        providerName: this.providerName,
        modelName: this.modelName,
        actualCostInr: this.estimatedCostInr,
        durationMs: Date.now() - start,
        errorCode: "provider_network_error",
      };
    }
  }
}

/**
 * Deterministic mock provider for automated tests (zero API cost).
 */
export class MockAiImageEditProvider implements AiImageEditingProvider {
  readonly providerName = "Mock AI Provider";
  readonly modelName = "mock-edit-v1";
  private readonly shouldFail: boolean;

  constructor(shouldFail = false) {
    this.shouldFail = shouldFail;
  }

  async editHairstyle(input: AiImageEditInput): Promise<AiImageEditOutput> {
    if (this.shouldFail) {
      return {
        success: false,
        providerName: this.providerName,
        modelName: this.modelName,
        actualCostInr: 4,
        durationMs: 25,
        errorCode: "mock_forced_failure",
      };
    }

    return {
      success: true,
      outputBuffer: input.imageBuffer,
      outputMimeType: input.mimeType,
      providerName: this.providerName,
      modelName: this.modelName,
      actualCostInr: 4,
      durationMs: 25,
    };
  }
}

export function getAiImageProvider(): AiImageEditingProvider | null {
  const cfg = getAiServerConfig();
  if (cfg.aiProvider === "mock") {
    return new MockAiImageEditProvider(false);
  }
  if (!cfg.isAiConfigured) {
    return null;
  }
  if (cfg.aiProvider === "openai") {
    return new OpenAiImageEditProvider(
      cfg.aiApiKey,
      cfg.aiModel,
      cfg.estimatedCostPerGenInr
    );
  }
  return null;
}
