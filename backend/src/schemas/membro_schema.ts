import { z } from 'zod';

//Verifica se os dados para o membro são válidos
export const membroSchema = z.object({
    id_utilizador: z.coerce.number({error: "O ID do utilizador deve ser um número válido."}).int().positive("O ID do utilizador deve ser positivo."),
    id_comunidade: z.coerce.number({error: "O ID da comunidade deve ser um número válido."}).int().positive("O ID da comunidade deve ser positivo."),
});