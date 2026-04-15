import { z } from 'zod';

//Verifica se os dados para criar um produto são válidos
export const produtoCreateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
    preco: z.number().positive("O preço deve ser um número positivo"),
    url: z.string().min(1, "URL é obrigatória"),
    loja: z.string().min(2, "Mínimo 2 caracteres").max(50, "Máximo 50 caracteres")
});

//Verifica se os dados para atualizar um produto são válidos
export const produtoUpdateSchema = z.object({
    metadata: z.object({
        nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres").optional(),
        preco_atual: z.number().positive("O preço deve ser um número positivo").optional(),
        url_produto: z.string().min(1, "URL é obrigatória").optional(),
        loja: z.string().min(2, "Mínimo 2 caracteres").max(50, "Máximo 50 caracteres").optional(),
        seguidores: z.array(z.number().int().positive()).optional()
    }).optional()
});

//Verifica se o id do produto é válido
export const produtoID = z.object({
    id: z.string().min(1, "O ID não pode estar vazio")
});