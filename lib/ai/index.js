import { AiProviderError } from "@/lib/ai/errors";
import { googleImageProvider } from "@/lib/ai/providers/google";
import { mockImageProvider } from "@/lib/ai/providers/mock";
import { pollinationsImageProvider } from "@/lib/ai/providers/pollinations";
import { hasPollinationsApiKey } from "@/lib/ai/providers/pollinations-config";

export function getImageProvider() {
  const provider = (process.env.AI_PROVIDER || (hasPollinationsApiKey() ? "pollinations" : "google")).toLowerCase();
  if (provider === "google" || provider === "google-vertex-ai") return googleImageProvider;
  if (provider === "pollinations") return pollinationsImageProvider;
  if (provider === "mock") return mockImageProvider;
  throw new AiProviderError(`Configured image provider is unavailable: ${provider}.`, { code: "AI_PROVIDER_UNAVAILABLE", retryable: false });
}

export function getImageProviderStatus() {
  const provider = (process.env.AI_PROVIDER || (hasPollinationsApiKey() ? "pollinations" : "google")).toLowerCase();
  if (provider === "pollinations") return { provider: "pollinations", configured: hasPollinationsApiKey() };
  if (provider === "mock") return { provider: "mock", configured: true };
  return { provider: "google-vertex-ai", configured: false };
}
