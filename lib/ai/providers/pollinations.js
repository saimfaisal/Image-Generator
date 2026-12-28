import { AiProviderError } from "@/lib/ai/errors";
import { getPollinationsApiKey, getPollinationsApiKeys } from "@/lib/ai/providers/pollinations-config";

function getEndpoint() {
  return process.env.POLLINATIONS_IMAGE_ENDPOINT || "https://gen.pollinations.ai/image/{prompt}";
}

function getEditEndpoint() {
  return process.env.POLLINATIONS_IMAGE_EDIT_ENDPOINT || "https://gen.pollinations.ai/v1/images/edits";
}

function getHeaders(apiKey = getPollinationsApiKey()) {
  return { Accept: "image/*, application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}`, "x-api-key": apiKey } : {}) };
}

function buildUrl(endpoint, prompt, width, height) {
  const encodedPrompt = encodeURIComponent(prompt);
  const url = endpoint.includes("{prompt}") ? endpoint.replaceAll("{prompt}", encodedPrompt) : `${endpoint.replace(/\/$/, "")}/${encodedPrompt}`;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}width=${width}&height=${height}`;
}

async function readImageResponse(response, apiKey) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.startsWith("image/")) {
    const buffer = Buffer.from(await response.arrayBuffer());
    return { dataUrl: `data:${contentType.split(";")[0]};base64,${buffer.toString("base64")}`, mimeType: contentType.split(";")[0] };
  }
  const data = await response.json().catch(() => null);
  const url = data?.url || data?.image?.url || data?.images?.[0]?.url || data?.data?.[0]?.url;
  if (url) {
    const imageResponse = await fetch(url, { headers: getHeaders(apiKey), signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS) });
    if (!imageResponse.ok) throw new Error(`Image URL returned HTTP ${imageResponse.status}`);
    const imageType = imageResponse.headers.get("content-type")?.split(";")[0] || data?.mimeType || "image/png";
    const buffer = Buffer.from(await imageResponse.arrayBuffer());
    return { dataUrl: `data:${imageType};base64,${buffer.toString("base64")}`, mimeType: imageType };
  }
  const base64 = data?.data?.[0]?.b64_json || data?.data?.[0]?.base64 || data?.b64_json || data?.data || data?.image;
  if (typeof base64 === "string") {
    if (base64.startsWith("data:image/")) return { dataUrl: base64, mimeType: base64.slice(5, base64.indexOf(";")) };
    if (/^[A-Za-z0-9+/=]+$/.test(base64)) return { dataUrl: `data:image/png;base64,${base64}`, mimeType: "image/png" };
  }
  throw new AiProviderError("Pollinations returned no image output.", { code: "POLLINATIONS_EMPTY_RESPONSE" });
}

async function toImageBlob(image) {
  if (image instanceof Blob) return image;
  if (Buffer.isBuffer(image)) return new Blob([image], { type: "image/png" });
  if (typeof image !== "string") throw new AiProviderError("An image file is required for editing.", { code: "POLLINATIONS_EDIT_IMAGE_REQUIRED", retryable: false });
  if (image.startsWith("data:")) {
    const match = /^data:(image\/[\w.+-]+);base64,(.+)$/s.exec(image);
    if (!match) throw new AiProviderError("The image data is invalid.", { code: "POLLINATIONS_EDIT_IMAGE_INVALID", retryable: false });
    return new Blob([Buffer.from(match[2], "base64")], { type: match[1] });
  }
  if (/^https?:\/\//i.test(image)) {
    const response = await fetch(image, { signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS) });
    if (!response.ok) throw new AiProviderError("The source image URL could not be downloaded.", { code: "POLLINATIONS_EDIT_IMAGE_DOWNLOAD_FAILED" });
    return await response.blob();
  }
  throw new AiProviderError("The image input format is unsupported.", { code: "POLLINATIONS_EDIT_IMAGE_INVALID", retryable: false });
}

const PROVIDER_TIMEOUT_MS = Number(process.env.POLLINATIONS_IMAGE_TIMEOUT_MS || 120_000);

export const pollinationsImageProvider = {
  id: "pollinations",
  model: () => process.env.POLLINATIONS_IMAGE_MODEL || "",
  async generate({ prompt, imageCount = 1, width = 1024, height = 1024 }) {
    const endpoint = getEndpoint();
    const method = (process.env.POLLINATIONS_IMAGE_METHOD || "GET").toUpperCase();
    const results = [];
    const apiKeys = getPollinationsApiKeys();
    for (let index = 0; index < imageCount; index += 1) {
      let generated = false;
      for (let keyIndex = 0; keyIndex < Math.max(apiKeys.length, 1); keyIndex += 1) {
        const apiKey = apiKeys[keyIndex];
        try {
          const response = await fetch(method === "POST" ? endpoint : buildUrl(endpoint, prompt, width, height), {
            method,
            headers: { ...getHeaders(apiKey), ...(method === "POST" ? { "Content-Type": "application/json" } : {}) },
            ...(method === "POST" ? { body: JSON.stringify({ prompt, model: this.model() || undefined, width, height }) } : {}),
            signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
          });
          if (!response.ok) {
            const detail = await response.text().catch(() => "");
            const code = response.status === 402 ? "POLLINATIONS_IMAGE_CREDITS" : response.status === 401 || response.status === 403 ? "POLLINATIONS_IMAGE_AUTH" : "POLLINATIONS_IMAGE_GENERATION_FAILED";
            if ((code === "POLLINATIONS_IMAGE_CREDITS" || code === "POLLINATIONS_IMAGE_AUTH") && keyIndex < apiKeys.length - 1) continue;
            throw new AiProviderError(`Pollinations image generation failed with HTTP ${response.status}.`, { code, cause: detail });
          }
          results.push(await readImageResponse(response, apiKey));
          generated = true;
          break;
        } catch (error) {
          if (error instanceof AiProviderError && (error.code === "POLLINATIONS_IMAGE_CREDITS" || error.code === "POLLINATIONS_IMAGE_AUTH") && keyIndex < apiKeys.length - 1) continue;
          console.error(JSON.stringify({ event: "pollinations.image_generation_failed", provider: "pollinations", error: error instanceof Error ? error.message : "unknown_error" }));
          if (error instanceof AiProviderError) throw error;
          throw new AiProviderError("Pollinations image generation failed.", { code: "POLLINATIONS_IMAGE_GENERATION_FAILED" });
        }
      }
      if (!generated) throw new AiProviderError("Pollinations image generation failed.", { code: "POLLINATIONS_IMAGE_GENERATION_FAILED" });
    }
    return results;
  },

  async edit({ image, prompt, size = "1024x1024" }) {
    try {
      const form = new FormData();
      const blob = await toImageBlob(image);
      form.append("image", blob, "input-image.png");
      form.append("prompt", prompt);
      form.append("model", "kontext");
      form.append("size", size);
      const response = await fetch(getEditEndpoint(), {
        method: "POST",
        headers: getHeaders(),
        body: form,
        signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        const code = response.status === 402 ? "POLLINATIONS_EDIT_CREDITS" : response.status === 401 || response.status === 403 ? "POLLINATIONS_EDIT_AUTH" : response.status === 400 || response.status === 422 ? "POLLINATIONS_EDIT_INVALID_REQUEST" : "POLLINATIONS_EDIT_FAILED";
        throw new AiProviderError(`Pollinations image edit failed with HTTP ${response.status}.`, { code, cause: detail });
      }
      return await readImageResponse(response);
    } catch (error) {
      console.error(JSON.stringify({ event: "pollinations.image_edit_failed", provider: "pollinations", error: error instanceof Error ? error.message : "unknown_error" }));
      if (error instanceof AiProviderError) throw error;
      throw new AiProviderError("Pollinations image edit failed.", { code: "POLLINATIONS_EDIT_FAILED" });
    }
  },
};
