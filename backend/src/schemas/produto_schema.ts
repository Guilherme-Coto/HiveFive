import { z } from 'zod';

// Schema para criação com API externa (só nome - utilizador_id já não é necessário)
export const produtoCreateExternoSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres")
});

// Schema para atualizar produto (sem url_produto e sem seguidores)
export const produtoUpdateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres").optional(),
    preco_atual: z.number().positive("O preço deve ser um número positivo").optional(),
    loja: z.string().min(2, "Mínimo 2 caracteres").max(50, "Máximo 50 caracteres").optional()
});

// Verifica se o id do produto é válido
export const produtoID = z.object({
    id: z.string().min(1, "O ID não pode estar vazio")
});

// Schema para favoritos (mantém-se)
export const produtoFavoritoSchema = z.object({
    utilizador_id: z.number().int().positive("ID do utilizador inválido"),
    produto_id: z.string().min(1, "ID do produto é obrigatório")
});