import { z } from 'zod';

//Verifica se os dados para criar a publicação são válidos
export const publicacaoCreateSchema = z.object({
    mensagem: z.string().max(500, "Máximo de 500 caracteres.").trim(),
    
    comunidadeID: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive(),

    utilizadorID: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive(),
    
    tipo: z.string({
        error: "Tem de ser uma string válida",
    }),

    midia: z.string({
        error: "Tem de ser uma string válida",
    })
});

//Verifica se o id da comunidade é um número
export const comunidadeID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});

//Verifica se o id do utilizador é um número
export const utilizadorID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});