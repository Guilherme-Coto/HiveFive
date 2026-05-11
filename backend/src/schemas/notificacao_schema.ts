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

//Verifica se o id da notificação é válido (agora para número)
export const notificacaoIdSchema = z.object({
    id: z.string().regex(/^\d+$/, "ID deve ser um número inteiro positivo")
});

export const notificacaoUpdateSchema = z.object({
    tipo: z.string().min(3, "Mínimo 3 caracteres").max(50, "Máximo 50 caracteres").trim().optional(),
    titulo: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres").trim().optional(),
    mensagem: z.string().min(5, "Mínimo 5 caracteres").max(500, "Máximo 500 caracteres").trim().optional(),
    metadata: z.object({lida: z.boolean().optional()}).optional()});

export const notificacaoQuerySchema = z.object({
    utilizador_id: z.coerce.number().int().positive().optional(),
    lida: z.enum(["true", "false"]).optional()
});