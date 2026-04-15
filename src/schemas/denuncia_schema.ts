import { z } from 'zod';

//Verifica se os dados para criar uma denúncia são válidos
export const denunciaCreateSchema = z.object({
    denunciante_id: z.number().int().positive("O denunciante_id deve ser um número positivo"),
    alvo_tipo: z.enum(["publicacao", "utilizador", "comunidade", "comentario"], {
        message: "O alvo_tipo deve ser: publicacao, utilizador, comunidade ou comentario"
    }),
    alvo_id: z.string().min(1, "O alvo_id é obrigatório"),
    motivo: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres")
});

//Verifica se os dados para atualizar uma denúncia são válidos
export const denunciaUpdateSchema = z.object({
    metadata: z.object({
        estado: z.enum(["aberto", "fechado"]).optional(),
        acao_tomada: z.enum(["removido", "avisado", "banido", "ignorado"]).optional(),
        moderador_id: z.number().int().positive().optional(),
        observacoes: z.string().max(500, "Máximo 500 caracteres").optional()
    }).optional()
});

//Verifica se o id da denúncia é válido
export const denunciaID = z.object({
    id: z.string().min(1, "O ID não pode estar vazio")
});