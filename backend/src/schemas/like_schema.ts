import { z } from "zod";

export const likeParamSchema = z.object({
  publicacaoId: z.coerce.number().int().positive(),
});