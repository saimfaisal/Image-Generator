import { AiProviderError } from "@/lib/ai/errors";
import { googleVideoProvider } from "@/lib/ai/video/google";
import { pollinationsVideoProvider } from "@/lib/ai/video/pollinations";
import { hasPollinationsApiKey } from "@/lib/ai/providers/pollinations-config";

export function getVideoProvider() {
  const provider = (process.env.VIDEO_PROVIDER || process.env.AI_PROVIDER || (hasPollinationsApiKey() ? "pollinations" : "google")).toLowerCase();
  if (provider === "pollinations") return pollinationsVideoProvider;
  if (provider === "google" || provider === "google-vertex-ai") return googleVideoProvider;
  throw new AiProviderError(`Configured video provider is unavailable: ${provider}.`, { code: "VIDEO_PROVIDER_UNAVAILABLE", retryable: false });
}

export function getVideoProviderStatus() {
  const provider = (process.env.VIDEO_PROVIDER || process.env.AI_PROVIDER || (hasPollinationsApiKey() ? "pollinations" : "google")).toLowerCase();
  if (provider === "pollinations") return { provider: "pollinations", configured: hasPollinationsApiKey(), model: pollinationsVideoProvider.model() };
  return { provider: "google-vertex-ai", configured: false, model: googleVideoProvider.model() };
}
