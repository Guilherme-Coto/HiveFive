import { z } from 'zod';

//Verifica se os dados para o membro são válidos
export const membroSchema = z.object({
    id_utilizador: z.coerce.number({error: "O ID do utilizador deve ser um número válido."}).int().positive("O ID do utilizador deve ser positivo."),
});

//Verifica se o id da comunidade é válido
export const comunidadeID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});
