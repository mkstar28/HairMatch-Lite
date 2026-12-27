import { getAiServerConfig } from "@/config/ai";
import type { Hairstyle } from "@/types/hairstyle";

export interface AiImageEditInput {
  imageBuffer: Buffer;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  hairstyle: Hairstyle;
  width?: number;
  height?: number;
}

export interface AiImageEditOutput {
  success: boolean;
  outputBuffer?: Buffer;
  outputMimeType?: string;
  providerName: string;
  modelName: string;
  actualCostInr: number;
  durationMs: number;
  httpStatus?: number;
  neuronUsage?: number | null;
  errorCode?: string;
  errorMessage?: string;
}

export interface AiImageEditingProvider {
  readonly providerName: string;
  readonly modelName: string;
  editHairstyle(input: AiImageEditInput): Promise<AiImageEditOutput>;
}

/**
 * Reusable hairstyle transformation prompt builder.
 * Preserves facial identity, skin tone, facial structure, eyes, nose, ears,
 * expression, age, and background while changing only the hairstyle.
 */
export function buildHairstyleEditPrompt(hairstyle: Hairstyle): string {
  return [
    `Edit ONLY the person's hairstyle in the reference photograph to a photorealistic men's "${hairstyle.name}" haircut.`,
    `Hairstyle reference: ${hairstyle.description.en}`,
    "Strict preservation rules:",
    "- Preserve the person's exact facial identity, facial structure, age, skin tone, eyes, nose, ears, and facial expression.",
    "- Preserve the original background, head pose, clothing, and overall lighting direction as closely as possible.",
    "- Change ONLY the hair on the head to match the selected hairstyle with realistic hair texture, natural lighting, and seamless hairline blending.",
    "- The output must look like an authentic, unedited real-world photograph.",
  ].join("\n");
}

/**
 * Cloudflare Workers AI adapter (@cf/black-forest-labs/flux-2-klein-4b).
 * Uses multipart/form-data without manually setting Content-Type boundary.
 * Never logs API tokens or user image data.
 */
export class CloudflareWorkersAiProvider implements AiImageEditingProvider {
  readonly providerName = "Cloudflare Workers AI";
  readonly modelName: string;
  private readonly accountId: string;
  private readonly apiToken: string;
  private readonly estimatedCostInr: number;

  constructor(
    accountId: string,
    apiToken: string,
    modelName: string,
    estimatedCostInr: number
  ) {
    this.accountId = accountId;
    this.apiToken = apiToken;
    this.modelName = modelName;
    this.estimatedCostInr = estimatedCostInr;
  }

  async editHairstyle(input: AiImageEditInput): Promise<AiImageEditOutput> {
    const start = Date.now();
    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
      this.accountId
    )}/ai/run/${this.modelName}`;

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

      form.append("prompt", buildHairstyleEditPrompt(input.hairstyle));
      form.append("input_image_0", blob, `selfie.${extension}`);
      form.append("width", String(input.width || 512));
      form.append("height", String(input.height || 512));

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          // Do NOT set Content-Type manually so fetch generates the multipart boundary.
        },
        body: form,
        signal: AbortSignal.timeout(45000),
      });

      const durationMs = Date.now() - start;
      const neuronsHeader = response.headers.get("x-cf-neurons");
      const parsedHeaderNeurons = neuronsHeader ? Number(neuronsHeader) : null;

      if (!response.ok) {
        let cfCode = `cloudflare_http_${response.status}`;
        let cfMessage = `Cloudflare Workers AI returned HTTP ${response.status}.`;

        try {
          const errJson = (await response.json()) as {
            errors?: Array<{ code?: number; message?: string }>;
          };
          const firstErr = errJson?.errors?.[0];
          if (firstErr?.code) {
            cfCode = `cf_${firstErr.code}`;
          }
          if (firstErr?.message) {
            cfMessage = firstErr.message.slice(0, 180);
          }
        } catch {
          // Ignore non-JSON error body
        }

        if (response.status === 401 || response.status === 403) {
          cfCode = "provider_auth_error";
          cfMessage = "Cloudflare API authentication failed. Check CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.";
        } else if (response.status === 404) {
          cfCode = "provider_invalid_model";
          cfMessage = `Cloudflare model "${this.modelName}" was not found.`;
        } else if (response.status === 429) {
          cfCode = "provider_rate_limit";
          cfMessage = "Cloudflare Workers AI daily free allocation or rate limit reached. Please try again later.";
        } else if (response.status === 400 || response.status === 422) {
          cfCode = "provider_invalid_image";
        }

        return {
          success: false,
          providerName: this.providerName,
          modelName: this.modelName,
          actualCostInr: this.estimatedCostInr,
          durationMs,
          httpStatus: response.status,
          neuronUsage: Number.isFinite(parsedHeaderNeurons)
            ? parsedHeaderNeurons
            : null,
          errorCode: cfCode,
          errorMessage: cfMessage,
        };
      }

      const contentType = response.headers.get("content-type") || "";

      // Binary image response fallback (some CF Workers AI image models return image/* directly)
      if (contentType.startsWith("image/")) {
        const arrBuf = await response.arrayBuffer();
        return {
          success: true,
          outputBuffer: Buffer.from(arrBuf),
          outputMimeType: contentType.split(";")[0],
          providerName: this.providerName,
          modelName: this.modelName,
          actualCostInr: this.estimatedCostInr,
          durationMs,
          httpStatus: response.status,
          neuronUsage: Number.isFinite(parsedHeaderNeurons)
            ? parsedHeaderNeurons
            : null,
        };
      }

      // Standard Cloudflare JSON envelope: { result: { image: "<base64>" }, success: true, errors: [] }
      const json = (await response.json()) as {
        success?: boolean;
        result?: { image?: string; neurons?: number };
        errors?: Array<{ code?: number; message?: string }>;
      };

      const neuronUsage =
        typeof json.result?.neurons === "number"
          ? json.result.neurons
          : Number.isFinite(parsedHeaderNeurons)
            ? parsedHeaderNeurons
            : null;

      if (json.success === false || !json.result?.image) {
        const firstErr = json.errors?.[0];
        return {
          success: false,
          providerName: this.providerName,
          modelName: this.modelName,
          actualCostInr: this.estimatedCostInr,
          durationMs,
          httpStatus: response.status,
          neuronUsage,
          errorCode: firstErr?.code
            ? `cf_${firstErr.code}`
            : "provider_empty_response",
          errorMessage:
            firstErr?.message?.slice(0, 180) ||
            "Cloudflare Workers AI returned no image.",
        };
      }

      const base64Data = json.result.image.replace(
        /^data:image\/[a-zA-Z0-9+.-]+;base64,/,
        ""
      );
      const outputBuffer = Buffer.from(base64Data, "base64");
      const isPng =
        outputBuffer.length >= 4 &&
        outputBuffer[0] === 0x89 &&
        outputBuffer[1] === 0x50;

      return {
        success: true,
        outputBuffer,
        outputMimeType: isPng ? "image/png" : "image/jpeg",
        providerName: this.providerName,
        modelName: this.modelName,
        actualCostInr: this.estimatedCostInr,
        durationMs,
        httpStatus: response.status,
        neuronUsage,
      };
    } catch (err) {
      const isTimeout =
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError");
      return {
        success: false,
        providerName: this.providerName,
        modelName: this.modelName,
        actualCostInr: this.estimatedCostInr,
        durationMs: Date.now() - start,
        errorCode: isTimeout ? "provider_timeout" : "provider_network_error",
        errorMessage: isTimeout
          ? "Cloudflare Workers AI request timed out."
          : "Network error contacting Cloudflare Workers AI.",
      };
    }
  }
}

/**
 * OpenAI Images Edits fallback adapter (supports gpt-image-1 and compatible models).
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
        signal: AbortSignal.timeout(45000),
      });

      const durationMs = Date.now() - start;

      if (!response.ok) {
        let providerErrorCode = `provider_http_${response.status}`;
        try {
          const errJson = (await response.json()) as {
            error?: { code?: string; type?: string };
          };
          if (errJson?.error?.code) {
            providerErrorCode = `provider_${errJson.error.code}`.slice(0, 64);
          }
        } catch {
          // Ignore non-JSON error body
        }
        return {
          success: false,
          providerName: this.providerName,
          modelName: this.modelName,
          actualCostInr: this.estimatedCostInr,
          durationMs,
          httpStatus: response.status,
          errorCode: providerErrorCode,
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
          httpStatus: response.status,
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
            httpStatus: imgRes.status,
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
          httpStatus: imgRes.status,
        };
      }

      return {
        success: false,
        providerName: this.providerName,
        modelName: this.modelName,
        actualCostInr: this.estimatedCostInr,
        durationMs,
        httpStatus: response.status,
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
 * Deterministic mock provider for automated unit tests (zero API cost).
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
  if (cfg.aiProvider === "cloudflare") {
    if (!cfg.isCloudflareConfigured) return null;
    return new CloudflareWorkersAiProvider(
      cfg.cloudflareAccountId,
      cfg.cloudflareApiToken,
      cfg.cloudflareModel,
      cfg.estimatedCostPerGenInr
    );
  }
  if (cfg.aiProvider === "openai") {
    if (!cfg.isOpenAiConfigured) return null;
    return new OpenAiImageEditProvider(
      cfg.aiApiKey,
      cfg.aiModel,
      cfg.estimatedCostPerGenInr
    );
  }
  return null;
}
