import { z } from "zod";

export const salvoParamSchema = z.object({
  publicacaoId: z.coerce.number().int().positive(),
});

export const salvoUtilizadorSchema = z.object({
  utilizadorId: z.coerce.number().int().positive(),
});