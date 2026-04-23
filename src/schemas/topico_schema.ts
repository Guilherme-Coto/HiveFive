import { z } from 'zod';

//Verifica se os dados para criar o tópico são válidos
export const topicoCreateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres"),
    descricao: z.string().min(10, "Mínimo de 10 caracteres").max(200, "Máximo de 200 scaracteres.").trim(),
});

//verificar se o id do tópico é um número
export const topicoID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});

//Verifica se o id da comunidade é um número
export const comunidadeID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});