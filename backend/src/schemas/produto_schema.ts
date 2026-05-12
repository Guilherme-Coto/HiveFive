import { z } from 'zod';

// Schema para criação com API externa
export const produtoCreateExternoSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
    preco: z.number().positive("O preço deve ser um número positivo").optional(),
    loja: z.string().min(2, "Mínimo 2 caracteres").max(50, "Máximo 50 caracteres").optional(),
    publicacaoId: z.number().int().positive("ID da publicação é obrigatório")  // ← ADICIONAR
});

// Schema para atualizar produto
export const produtoUpdateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres").optional(),
    preco_atual: z.number().positive("O preço deve ser um número positivo").optional(),
    loja: z.string().min(2, "Mínimo 2 caracteres").max(50, "Máximo 50 caracteres").optional()
});

// Verifica se o id do produto é válido
export const produtoIdSchema = z.object({
    id: z.string().regex(/^\d+$/, "ID deve ser um número inteiro positivo")
});

// Schema para favoritos
export const produtoFavoritoSchema = z.object({
    produto_id: z.number().int().positive("ID do produto inválido")
});