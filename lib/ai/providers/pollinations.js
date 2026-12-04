import { AiProviderError } from "@/lib/ai/errors";

function getEndpoint() {
  return process.env.POLLINATIONS_IMAGE_ENDPOINT || "https://gen.pollinations.ai/image/{prompt}";
}

function getHeaders() {
  const apiKey = process.env.POLLINATIONS_API_KEY;
  return { Accept: "image/*, application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}`, "x-api-key": apiKey } : {}) };
}

function buildUrl(endpoint, prompt, width, height) {
  const encodedPrompt = encodeURIComponent(prompt);
  const url = endpoint.includes("{prompt}") ? endpoint.replaceAll("{prompt}", encodedPrompt) : `${endpoint.replace(/\/$/, "")}/${encodedPrompt}`;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}width=${width}&height=${height}`;
}

async function readImageResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.startsWith("image/")) {
    const buffer = Buffer.from(await response.arrayBuffer());
    return { dataUrl: `data:${contentType.split(";")[0]};base64,${buffer.toString("base64")}`, mimeType: contentType.split(";")[0] };
  }
  const data = await response.json().catch(() => null);
  const url = data?.url || data?.image?.url || data?.images?.[0]?.url || data?.data?.[0]?.url;
  if (url) {
    const imageResponse = await fetch(url);
    if (!imageResponse.ok) throw new Error(`Image URL returned HTTP ${imageResponse.status}`);
    const imageType = imageResponse.headers.get("content-type")?.split(";")[0] || data?.mimeType || "image/png";
    const buffer = Buffer.from(await imageResponse.arrayBuffer());
    return { dataUrl: `data:${imageType};base64,${buffer.toString("base64")}`, mimeType: imageType };
  }
  const base64 = data?.data || data?.image;
  if (typeof base64 === "string" && base64.startsWith("data:image/")) return { dataUrl: base64, mimeType: base64.slice(5, base64.indexOf(";")) };
  throw new AiProviderError("Pollinations returned no image output.", { code: "POLLINATIONS_EMPTY_RESPONSE" });
}

const PROVIDER_TIMEOUT_MS = Number(process.env.POLLINATIONS_IMAGE_TIMEOUT_MS || 120_000);

export const pollinationsImageProvider = {
  id: "pollinations",
  model: () => process.env.POLLINATIONS_IMAGE_MODEL || "",
  async generate({ prompt, imageCount = 1, width = 1024, height = 1024 }) {
    const endpoint = getEndpoint();
    const method = (process.env.POLLINATIONS_IMAGE_METHOD || "GET").toUpperCase();
    const results = [];
    for (let index = 0; index < imageCount; index += 1) {
      try {
        const response = await fetch(method === "POST" ? endpoint : buildUrl(endpoint, prompt, width, height), {
          method,
          headers: { ...getHeaders(), ...(method === "POST" ? { "Content-Type": "application/json" } : {}) },
          ...(method === "POST" ? { body: JSON.stringify({ prompt, model: this.model() || undefined, width, height }) } : {}),
          signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        results.push(await readImageResponse(response));
      } catch (error) {
        console.error(JSON.stringify({ event: "pollinations.image_generation_failed", provider: "pollinations", error: error instanceof Error ? error.message : "unknown_error" }));
        if (error instanceof AiProviderError) throw error;
        throw new AiProviderError("Pollinations image generation failed.", { code: "POLLINATIONS_IMAGE_GENERATION_FAILED" });
      }
    }
    return results;
  },
};
