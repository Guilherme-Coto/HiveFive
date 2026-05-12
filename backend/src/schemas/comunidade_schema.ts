import { z } from 'zod';

//Verifica se os dados para criar a comunidade são válidos
export const comunidadeCreateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres"),
    descricao: z.string().min(20, "Mínimo de 20 caracteres").max(500, "Máximo de 500 caracteres.").trim(),
    regras: z.string().min(20, "Mínimo de 20 caracteres").max(900, "Máximo de 900 caracteres.").trim(),
    topicoId: z.number().int().positive("A comunidade deve ter um tópico."),
});

//Verifica se o id da comunidade é um número
export const comunidadeID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});

//Verifica se o nome pesquisado é válido
export const nomeValido = z.object({
    nome: z.string().min(1, "Mínimo 1 caracter na pesquisa").max(30, "Máximo 30 caracteres de pesquisa.")
})

//Verifica se o id do utilizador é um número
export const utilizadorID = z.object({
    id_utilizador: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});

export const idParamSchema = z.object({
    id: z.coerce.number().int().positive("O ID deve ser um número inteiro positivo")
});

export const comunidadeUpdateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres").optional(),
    descricao: z.string().min(20, "Mínimo de 20 caracteres").max(500, "Máximo de 500 caracteres.").trim().optional(),
    regras: z.string().min(20, "Mínimo de 20 caracteres").max(900, "Máximo de 900 caracteres.").trim().optional(),
});

//Verifica se o nome da comunidade é válido
export const comunidadeNameSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres"),
});
