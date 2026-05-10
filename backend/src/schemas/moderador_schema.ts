import { z } from 'zod';

export const createModeradorSchema = z.object({
  id_utilizador: z.number().int().positive("O ID deve ser um número positivo"),
  id_comunidade: z.number().int().positive("O ID deve ser um número positivo"),
  id_subcomunidade: z.number().int().positive("O ID deve ser um número positivo"),
});

export const idParamSchema = z.object({
    id: z.coerce.number().int().positive("O ID deve ser um número inteiro positivo")
});

export const idComunidadeParamSchema = z.object({
    id_comunidade: z.coerce.number().int().positive("O ID deve ser um número inteiro positivo")
});