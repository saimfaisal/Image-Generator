import { jsonError, jsonSuccess } from "@/lib/api/errors";
import { getRequestId, logRequest } from "@/lib/api/request";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { getGoogleConfigStatus } from "@/lib/google/config";
import { getImageProviderStatus } from "@/lib/ai";
import { getVideoProviderStatus } from "@/lib/ai/video";

export async function GET(request) {
  const requestId = getRequestId(request);
  try {
    await requireAuthenticatedUser();
    const google = getGoogleConfigStatus();
    const image = getImageProviderStatus();
    const video = getVideoProviderStatus();
    const configuration = image.provider === "google-vertex-ai" && video.provider === "google-vertex-ai" ? google : { provider: image.provider, image, video, storage: { configured: image.configured }, vertexAi: { configured: false } };
    const response = jsonSuccess({ configuration }, { requestId });
    logRequest(request, { requestId, scope: "platform.config", status: 200 });
    return response;
  } catch (error) {
    const response = jsonError(error, { requestId });
    logRequest(request, { requestId, scope: "platform.config", status: response.status });
    return response;
  }
}
