import { z } from "zod";

export const likeParamSchema = z.object({
  publicacaoId: z.coerce
    .number({
      error: "O ID da publicação deve ser um número válido"
    })
    .int()
    .positive("O ID da publicação deve ser positivo"),
});