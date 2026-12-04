import { z } from "zod";

export const imageEditSchema = z.object({
  prompt: z.string().trim().min(3, "Editing instructions must be at least 3 characters.").max(4000, "Editing instructions must be 4000 characters or fewer."),
  projectId: z.string().cuid().nullable().optional(),
});
