import { z } from 'zod';

//Verifica se os dados para criar a comunidade são válidos
export const comunidadeCreateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres"),
    descricao: z.string().min(30, "Mínimo de 30 caracteres").max(500, "Máximo de 500 caracteres.").trim(),
    regras: z.string().min(20, "Mínimo de 20 caracteres").max(900, "Máximo de 900 caracteres.").trim(),
    topicoId: z.number().int().positive("A comunidade deve ter um tópico."),
});

//Verifica se o id da comunidade é um número
export const comunidadeID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});