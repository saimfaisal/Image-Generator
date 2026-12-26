import { AiProviderError } from "@/lib/ai/errors";
import { getPollinationsApiKey } from "@/lib/ai/providers/pollinations-config";

const PROVIDER_TIMEOUT_MS = Number(process.env.POLLINATIONS_VIDEO_TIMEOUT_MS || 10 * 60 * 1000);

function getEndpoint() {
  return process.env.POLLINATIONS_VIDEO_ENDPOINT || "https://gen.pollinations.ai/video/{prompt}";
}

function getHeaders() {
  const apiKey = getPollinationsApiKey();
  return { Accept: "video/mp4, video/*, application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}`, "x-api-key": apiKey } : {}) };
}

function buildUrl(prompt, { aspectRatio, durationSeconds }) {
  const endpoint = getEndpoint();
  const encodedPrompt = encodeURIComponent(prompt);
  const url = endpoint.includes("{prompt}") ? endpoint.replaceAll("{prompt}", encodedPrompt) : `${endpoint.replace(/\/$/, "")}/${encodedPrompt}`;
  const query = new URLSearchParams();
  if (process.env.POLLINATIONS_VIDEO_MODEL) query.set("model", process.env.POLLINATIONS_VIDEO_MODEL);
  if (aspectRatio) query.set("aspectRatio", aspectRatio);
  if (durationSeconds) query.set("duration", String(durationSeconds));
  const separator = url.includes("?") ? "&" : "?";
  return query.size ? `${url}${separator}${query.toString()}` : url;
}

async function readVideoResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.startsWith("video/")) {
    const buffer = Buffer.from(await response.arrayBuffer());
    return { dataUrl: `data:${contentType.split(";")[0]};base64,${buffer.toString("base64")}`, mimeType: contentType.split(";")[0] };
  }

  const data = await response.json().catch(() => null);
  const url = data?.url || data?.video?.url || data?.videos?.[0]?.url || data?.data?.[0]?.url;
  if (url) return { url, mimeType: data?.mimeType || "video/mp4" };

  const base64 = data?.b64_json || data?.base64 || data?.video?.base64 || data?.data?.[0]?.b64_json;
  if (typeof base64 === "string") return { dataUrl: base64.startsWith("data:video/") ? base64 : `data:video/mp4;base64,${base64}`, mimeType: "video/mp4" };
  throw new AiProviderError("Pollinations returned no video output.", { code: "POLLINATIONS_VIDEO_EMPTY_RESPONSE" });
}

export const pollinationsVideoProvider = {
  id: "pollinations",
  model: () => process.env.POLLINATIONS_VIDEO_MODEL || "google/veo-3.1-fast",
  async start({ prompt, aspectRatio = "16:9", durationSeconds = 8 }) {
    if (!getPollinationsApiKey()) throw new AiProviderError("Pollinations is not configured.", { code: "POLLINATIONS_VIDEO_AUTH", retryable: false });
    try {
      const response = await fetch(buildUrl(prompt, { aspectRatio, durationSeconds }), { headers: getHeaders(), signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS) });
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        const code = response.status === 402 ? "POLLINATIONS_VIDEO_CREDITS" : response.status === 401 || response.status === 403 ? "POLLINATIONS_VIDEO_AUTH" : "POLLINATIONS_VIDEO_GENERATION_FAILED";
        throw new AiProviderError(`Pollinations video generation failed with HTTP ${response.status}.`, { code, cause: detail });
      }
      return await readVideoResponse(response);
    } catch (error) {
      console.error(JSON.stringify({ event: "pollinations.video_generation_failed", provider: "pollinations", error: error instanceof Error ? error.message : "unknown_error" }));
      if (error instanceof AiProviderError) throw error;
      throw new AiProviderError("Pollinations video generation failed.", { code: "POLLINATIONS_VIDEO_GENERATION_FAILED" });
    }
  },
};
