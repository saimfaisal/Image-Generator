"use client";

import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function ProviderStatus() {
  const [configuration, setConfiguration] = useState(null);
  useEffect(() => { fetch("/api/platform/config").then((response) => response.ok ? response.json() : null).then((data) => setConfiguration(data?.configuration || null)).catch(() => undefined); }, []);
  if (!configuration) return <Card className="p-4 text-xs text-zinc-500"><LoaderCircle className="mr-2 inline animate-spin" size={14} />Checking image provider configuration…</Card>;
  const provider = configuration.provider || (configuration.vertexAi?.configured ? "google-vertex-ai" : "unknown");
  const ready = provider === "google-vertex-ai" ? Boolean(configuration.vertexAi?.configured && configuration.storage?.configured) : Boolean(configuration.image?.configured || configuration.storage?.configured);
  const label = provider === "pollinations" ? "Pollinations" : provider === "google-vertex-ai" ? "Google Vertex AI" : provider;
  return <Card className={`p-4 ${ready ? "border-emerald-400/20 bg-emerald-400/10" : "border-amber-400/30 bg-amber-400/10"}`}><p className={`text-sm font-semibold ${ready ? "text-emerald-300" : "text-amber-200"}`}>{ready ? `${label} image generation is ready` : `${label} image provider needs configuration`}</p><p className={`mt-1 text-xs leading-5 ${ready ? "text-emerald-100/70" : "text-amber-100/70"}`}>{ready ? "The provider is configured server-side and ready to generate images." : "Add the required server-side provider credentials and endpoint."}</p></Card>;
}
