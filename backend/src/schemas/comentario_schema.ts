import { z } from 'zod';

export const comentarioCreateSchema = z.object({
  comentario: z
    .string()
    .min(3, "Mínimo 3 caracteres")
    .max(500, "Máximo 500 caracteres"),

  publicacaoId: z.coerce.number({
    error: "O ID da publicação tem de ser um número válido",
  }).int().positive(),

  utilizadorId: z.coerce.number({
    error: "O ID do utilizador tem de ser um número válido",
  }).int().positive()
});

export const utilizadorId = z.object({
  id: z.coerce.number({
    error: "O ID tem de ser um número válido",
  }).int().positive()
});

export const publicacaoId = z.object({
  publicacaoId: z.coerce.number({
    error: "O ID tem de ser um número válido",
  }).int().positive()
});

export const comentarioId = z.object({
  id: z.coerce.number({
    error: "O ID tem de ser um número válido",
  }).int().positive()
});

export const comentarioUpdateSchema = z.object({
  comentario: z
    .string()
    .min(3, "Mínimo 3 caracteres")
    .max(500, "Máximo 500 caracteres")
});