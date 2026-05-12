import { z } from "zod";

const tipoEnum = z.enum(["publico", "anonimo"]);

export const publicacaoCreateSchema = z.object({
  mensagem: z
    .string()
    .min(1, "A mensagem é obrigatória.")
    .max(500, "Máximo de 500 caracteres.")
    .trim(),

  comunidadeId: z.coerce
    .number({
      error: "O ID da comunidade tem de ser um número válido",
    })
    .int()
    .positive()
    .optional(),

  subComunidadeId: z.coerce
    .number({
      error: "O ID da subcomunidade tem de ser um número válido",
    })
    .int()
    .positive()
    .optional(),

  utilizadorId: z.coerce
    .number({
      error: "O ID do utilizador tem de ser um número válido",
    })
    .int()
    .positive(),

  tipo: tipoEnum,

  midia: z.string().trim().optional(),
}).refine((data) => {
  const hasComunidade = !!data.comunidadeId;
  const hasSub = !!data.subComunidadeId;

  return hasComunidade !== hasSub;
}, {
  message: "Deve enviar comunidadeId OU subComunidadeId (apenas um)",
  path: ["comunidadeId"]
});

export const publicacaoUpdateSchema = z.object({
  mensagem: z.string().min(1, "A mensagem é obrigatória."),
  midia: z.string().trim().optional(),
  tipo: tipoEnum,
  comunidadeId: z.coerce.number().int().positive().optional(),
  subComunidadeId: z.coerce.number().int().positive().optional(),
  utilizadorId: z.coerce.number().int().positive(),
}).refine((data) => {
  if (data.comunidadeId || data.subComunidadeId) {
    const hasComunidade = !!data.comunidadeId;
    const hasSub = !!data.subComunidadeId;
    return hasComunidade !== hasSub;
  }
  return true;
}, {
  message: "Deve enviar comunidadeId OU subComunidadeId (apenas um)",
  path: ["comunidadeId"]
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive({
    error: "O ID tem de ser um número válido",
  })
});