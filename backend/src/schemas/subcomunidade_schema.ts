import { z } from "zod";

export const subComunidadeCreateSchema = z.object({
  nome: z.string().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres").trim(),
  descricao: z.string().min(20, "Mínimo 20 caracteres").max(500, "Máximo 500 caracteres").trim(),
  regras: z.string().min(20, "Mínimo 20 caracteres").max(900, "Máximo 900 caracteres").trim(),
  comunidadePaiId: z.coerce.number({error: "O ID da comunidade pai tem de ser um número válido",}).int().positive(),
});

export const subComunidadeIdParamSchema = z.object({
  id: z.coerce.number({error: "O ID tem de ser um número válido",}).int().positive(),
});

export const comunidadePaiIdParamSchema = z.object({
  id: z.coerce.number({error: "O ID da comunidade tem de ser um número válido",}).int().positive(),
});