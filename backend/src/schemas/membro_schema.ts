import { z } from 'zod';

//Verifica se os dados para o membro são válidos
export const membroSchema = z.object({
    id_utilizador : z.coerce.number().int().positive("O id do utilizador deve ser um inteiro positivo."),
});

//Verifica se o id da comunidade é válido
//Verifica se o id da comunidade é um número
export const comunidadeID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});
