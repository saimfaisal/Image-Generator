import { z } from "zod";

export const promptEnhanceSchema = z.object({
  prompt: z.string().trim().min(3, "Prompt must be at least 3 characters.").max(4000, "Prompt must be 4000 characters or fewer."),
});
