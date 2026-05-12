import { z } from 'zod';

export const createCriadorSchema = z.object({
  id_utilizador: z.coerce.number({error: "O ID do utilizador deve ser um número válido"}).int().positive("O ID do utilizador deve ser positivo"),
  id_comunidade: z.coerce.number().int().positive().optional(),
  id_subcomunidade: z.coerce.number().int().positive().optional()}).refine((data) => {
  const hasComunidade = !!data.id_comunidade;
  const hasSub = !!data.id_subcomunidade;

  return hasComunidade !== hasSub;
}, {
  message: "Deve enviar id_comunidade OU id_subcomunidade",
  path: ["id_comunidade"]
});


export const idParamSchema = z.object({
    id: z.coerce.number().int().positive("O ID deve ser um número inteiro positivo")
});

export const idComunidadeParamSchema = z.object({
    id_comunidade: z.coerce.number().int().positive("O ID deve ser um número inteiro positivo")
});