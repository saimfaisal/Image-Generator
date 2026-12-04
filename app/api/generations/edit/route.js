import { prisma } from "@/lib/prisma";
import { ApiError, jsonError, jsonSuccess } from "@/lib/api/errors";
import { getRequestId, logRequest } from "@/lib/api/request";
import { requireAuthenticatedUser, requireOwnedProject } from "@/lib/auth/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { AiProviderError } from "@/lib/ai/errors";
import { getImageProvider } from "@/lib/ai";
import { storeGeneratedImage } from "@/lib/storage";
import { imageEditSchema } from "@/lib/validations/image-edit";

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

export async function POST(request) {
  const requestId = getRequestId(request);
  let generation;
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 20 * 1024 * 1024) throw new ApiError(413, "REQUEST_TOO_LARGE", "Image edit request is too large.");
    const user = await requireAuthenticatedUser();
    const rate = await checkRateLimit({ request, scope: "generation.edit", userId: user.id, limit: 10, windowMs: 60 * 60_000 });
    if (rate.unavailable) throw new ApiError(503, "RATE_LIMIT_UNAVAILABLE", "Image editing is temporarily unavailable.");
    if (!rate.allowed) throw new ApiError(429, "RATE_LIMITED", "Too many image edit requests. Please try again later.");

    const contentType = request.headers.get("content-type") || "";
    let image;
    let prompt;
    let projectId;
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      image = form.get("image");
      prompt = form.get("prompt");
      projectId = form.get("projectId") || null;
    } else {
      const body = await request.json().catch(() => null);
      image = body?.image ?? body?.imageUrl ?? body?.imageBase64;
      prompt = body?.prompt;
      projectId = body?.projectId || null;
    }
    const parsed = imageEditSchema.safeParse({ prompt, projectId });
    if (!parsed.success) throw new ApiError(400, "VALIDATION_ERROR", "Please provide valid editing instructions.", { fields: parsed.error.flatten().fieldErrors });
    const isFile = typeof File !== "undefined" && image instanceof File;
    if (isFile) {
      if (!image.size) throw new ApiError(400, "IMAGE_REQUIRED", "Please upload an image to edit.");
      if (!image.type.startsWith("image/")) throw new ApiError(415, "UNSUPPORTED_IMAGE_TYPE", "Only image files can be edited.");
      if (image.size > MAX_IMAGE_BYTES) throw new ApiError(413, "IMAGE_TOO_LARGE", "The image must be smaller than 15 MB.");
    } else if (typeof image !== "string" || !image.trim()) {
      throw new ApiError(400, "IMAGE_REQUIRED", "Please upload or provide an image to edit.");
    }
    if (parsed.data.projectId) await requireOwnedProject(parsed.data.projectId, user.id);

    const provider = getImageProvider();
    if (typeof provider.edit !== "function") throw new AiProviderError("The configured image provider does not support image editing.", { code: "IMAGE_EDIT_UNSUPPORTED", retryable: false });
    generation = await prisma.generation.create({ data: { prompt: parsed.data.prompt, provider: `${provider.id}-edit`, model: "kontext", status: "PENDING", width: 1024, height: 1024, aspectRatio: "1:1", quality: "standard", imageCount: 1, userId: user.id, projectId: parsed.data.projectId || null } });
    await prisma.generation.update({ where: { id: generation.id }, data: { status: "PROCESSING" } });
    const output = await provider.edit({ image, prompt: parsed.data.prompt, size: "1024x1024" });
    const stored = await storeGeneratedImage(output);
    const updated = await prisma.$transaction(async (transaction) => {
      const result = await transaction.generation.update({ where: { id: generation.id }, data: { status: "COMPLETED", outputUrl: stored.url, outputUrls: [stored.url], completedAt: new Date(), errorMessage: null } });
      if (parsed.data.projectId) await transaction.image.create({ data: { originalUrl: stored.url, filename: `${generation.id}.${stored.mimeType?.split("/")[1] || "png"}`, mimeType: stored.mimeType || "image/png", width: 1024, height: 1024, projectId: parsed.data.projectId, userId: user.id } });
      return result;
    }, { maxWait: 10_000, timeout: 60_000 });
    const response = jsonSuccess({ generation: updated, edited: true }, { requestId, status: 201 });
    logRequest(request, { requestId, scope: "generations.edit", status: 201 });
    return response;
  } catch (error) {
    if (generation?.id) await prisma.generation.update({ where: { id: generation.id }, data: { status: "FAILED", errorMessage: error?.code || "IMAGE_EDIT_FAILED" } }).catch(() => undefined);
    const providerStatus = error?.code === "IMAGE_EDIT_UNSUPPORTED" ? 503 : error?.code === "POLLINATIONS_EDIT_CREDITS" ? 402 : error?.code === "POLLINATIONS_EDIT_AUTH" ? 502 : 502;
    const providerMessage = error?.code === "IMAGE_EDIT_UNSUPPORTED" ? "Image editing is not supported by the configured provider." : error?.code === "POLLINATIONS_EDIT_CREDITS" ? "Pollinations image editing credits are unavailable. Please add credits or use another configured provider." : error?.code === "POLLINATIONS_EDIT_AUTH" ? "Pollinations authentication failed. Please check the server API key." : "The image edit provider failed. Please try again.";
    const safeError = error instanceof AiProviderError ? new ApiError(providerStatus, error.code, providerMessage) : error;
    const response = jsonError(safeError, { requestId });
    logRequest(request, { requestId, scope: "generations.edit", status: response.status });
    return response;
  }
}
