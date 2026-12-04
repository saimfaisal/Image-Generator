import { ApiError, jsonError, jsonSuccess } from "@/lib/api/errors";
import { getRequestId, logRequest, parseBody } from "@/lib/api/request";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { AiProviderError } from "@/lib/ai/errors";
import { getGroqResponseText, groqChatProvider } from "@/lib/ai/chat/groq";
import { checkRateLimit } from "@/lib/rate-limit";
import { promptEnhanceSchema } from "@/lib/validations/prompt";

export async function POST(request) {
  const requestId = getRequestId(request);

  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 100_000) throw new ApiError(413, "REQUEST_TOO_LARGE", "Prompt request is too large.");

    const user = await requireAuthenticatedUser();
    const rate = await checkRateLimit({ request, scope: "prompt.enhance", userId: user.id, limit: 30, windowMs: 60 * 60_000 });
    if (rate.unavailable) throw new ApiError(503, "RATE_LIMIT_UNAVAILABLE", "Prompt enhancement is temporarily unavailable.");
    if (!rate.allowed) throw new ApiError(429, "RATE_LIMITED", "Too many prompt enhancement requests. Please try again later.");

    const { prompt } = await parseBody(request, promptEnhanceSchema);
    const response = await groqChatProvider.generate({
      messages: [
        {
          role: "system",
          content: "You are an expert image-prompt editor. Rewrite the user's prompt into one polished, detailed image-generation prompt. Preserve the user's subject and intent, add useful details about composition, lighting, mood, materials, camera perspective, and visual style when appropriate. Return only the rewritten prompt, with no title, explanation, quotation marks, or bullet points. Keep it under 4000 characters.",
        },
        { role: "user", content: prompt },
      ],
    });
    const enhancedPrompt = getGroqResponseText(response).trim();
    if (!enhancedPrompt) throw new AiProviderError("Prompt enhancer returned an empty response.", { code: "PROMPT_ENHANCER_EMPTY" });

    const result = jsonSuccess({ prompt: enhancedPrompt.slice(0, 4000) }, { requestId });
    logRequest(request, { requestId, scope: "prompt.enhance", status: 200 });
    return result;
  } catch (error) {
    const safeError = error instanceof AiProviderError ? new ApiError(502, error.code, "Prompt enhancement is temporarily unavailable.") : error;
    const response = jsonError(safeError, { requestId });
    logRequest(request, { requestId, scope: "prompt.enhance", status: response.status });
    return response;
  }
}
