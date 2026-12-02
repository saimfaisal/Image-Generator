import Groq from "groq-sdk";
import { AiProviderError } from "@/lib/ai/errors";

const TRANSCRIPTION_MODEL = process.env.GROQ_TRANSCRIPTION_MODEL || "whisper-large-v3-turbo";

export async function transcribeAudio(file) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new AiProviderError("Groq is not configured.", { code: "GROQ_NOT_CONFIGURED", retryable: false });
  try {
    const response = await new Groq({ apiKey, timeout: 60_000, maxRetries: 1 }).audio.transcriptions.create({ file, model: TRANSCRIPTION_MODEL, response_format: "json", prompt: "Transcribe English or Urdu speech accurately." });
    return response?.text?.trim() || "";
  } catch (error) {
    throw new AiProviderError("Groq transcription failed.", { code: "GROQ_TRANSCRIPTION_FAILED", cause: error });
  }
}
