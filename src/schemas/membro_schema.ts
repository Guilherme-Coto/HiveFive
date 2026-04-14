import { z } from 'zod';

//Verifica se os dados para o membro são válidos
export const membroSchema = z.object({
    id_utilizador : z.number().int().positive("O id do utilizador deve ser um inteiro positivo."),
    id_comunidade: z.number().int().positive("O id da comunidade deve ser um inteiro positivo"),
});