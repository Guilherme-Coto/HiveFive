import { z } from 'zod';

//Verifica se os dados para criar uma notificação são válidos
export const notificacaoCreateSchema = z.object({
    utilizador_id: z.number().int().positive("O utilizador_id deve ser um número positivo"),
    tipo: z.string().min(3, "Mínimo 3 caracteres").max(50, "Máximo 50 caracteres"),
    titulo: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
    mensagem: z.string().min(5, "Mínimo 5 caracteres").max(500, "Máximo 500 caracteres"),
    metadata: z.object({
        lida: z.boolean().optional()
    }).optional()
});

//Verifica se o id da notificação é válido
export const notificacaoID = z.object({
    id: z.string().min(1, "O ID não pode estar vazio")
});