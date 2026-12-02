import { ApiError, jsonError, jsonSuccess } from "@/lib/api/errors";
import { getRequestId, logRequest } from "@/lib/api/request";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { AiProviderError } from "@/lib/ai/errors";
import { transcribeAudio } from "@/lib/ai/chat/transcription";

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg", "audio/wav", "audio/x-wav"]);

export async function POST(request) {
  const requestId = getRequestId(request);
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_AUDIO_BYTES + 100_000) throw new ApiError(413, "AUDIO_TOO_LARGE", "Audio recordings must be 10 MB or smaller.");
    const user = await requireAuthenticatedUser();
    const rate = await checkRateLimit({ request, scope: "voice.transcribe", userId: user.id, limit: 20, windowMs: 60 * 60_000 });
    if (rate.unavailable) throw new ApiError(503, "RATE_LIMIT_UNAVAILABLE", "Transcription is temporarily unavailable.");
    if (!rate.allowed) throw new ApiError(429, "RATE_LIMITED", "Too many transcription requests. Please try again later.");
    const formData = await request.formData();
    const audio = formData.get("audio");
    if (!audio || typeof audio.arrayBuffer !== "function") throw new ApiError(400, "AUDIO_REQUIRED", "Please provide an audio recording.");
    if (audio.size <= 0) throw new ApiError(400, "EMPTY_AUDIO", "The audio recording is empty.");
    if (audio.size > MAX_AUDIO_BYTES) throw new ApiError(413, "AUDIO_TOO_LARGE", "Audio recordings must be 10 MB or smaller.");
    const type = (audio.type || "").split(";")[0].toLowerCase();
    if (!ALLOWED_TYPES.has(type)) throw new ApiError(415, "UNSUPPORTED_AUDIO_FORMAT", "This audio format is not supported. Please record again in a supported browser.");
    const extension = type === "audio/mp4" ? "m4a" : type === "audio/ogg" ? "ogg" : type === "audio/wav" || type === "audio/x-wav" ? "wav" : type === "audio/mpeg" ? "mp3" : "webm";
    const file = new File([await audio.arrayBuffer()], audio.name || `recording.${extension}`, { type });
    const text = await transcribeAudio(file);
    if (!text) throw new ApiError(422, "EMPTY_TRANSCRIPTION", "No speech was detected. Please record a clearer message.");
    const response = jsonSuccess({ text }, { requestId });
    logRequest(request, { requestId, scope: "voice.transcribe", status: 200 });
    return response;
  } catch (error) {
    const normalized = error instanceof AiProviderError ? new ApiError(502, error.code, "Transcription service is temporarily unavailable.") : error;
    const response = jsonError(normalized, { requestId });
    logRequest(request, { requestId, scope: "voice.transcribe", status: response.status });
    return response;
  }
}
