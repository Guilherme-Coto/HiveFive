import { z } from 'zod';

// Verifica se os dados para criar uma votação são válidos
export const votacaoCreateSchema = z.discriminatedUnion('tipo', [
    // Tipo comunidade
    z.object({
        tipo: z.literal('comunidade'),
        criador_id: z.number().int().positive("O criador_id deve ser um número positivo"),
        nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
        descricao: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres"),
        data_fim: z.string().min(1, "Data fim é obrigatória"),
        total_votos_necessarios: z.number().int().positive("Deve ser um número positivo"),
        comunidade_proposta: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres")
    }),
    // Tipo moderador 
    z.object({
        tipo: z.literal('moderador'),
        criador_id: z.number().int().positive("O criador_id deve ser um número positivo"),
        nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
        descricao: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres"),
        data_fim: z.string().min(1, "Data fim é obrigatória"),
        total_votos_necessarios: z.number().int().positive("Deve ser um número positivo"),
        comunidade_id: z.number().int().positive().optional(),
        subcomunidade_id: z.number().int().positive().optional(),
        candidato_id: z.number().int().positive("O candidato_id deve ser um número positivo")
    }).refine(data => data.comunidade_id || data.subcomunidade_id, {
        message: "É necessário fornecer comunidade_id ou subcomunidade_id",
        path: ["comunidade_id", "subcomunidade_id"]
    }),
    // Tipo evento
    z.object({
        tipo: z.literal('evento'),
        criador_id: z.number().int().positive("O criador_id deve ser um número positivo"),
        nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
        descricao: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres"),
        data_fim: z.string().min(1, "Data fim é obrigatória"),
        total_votos_necessarios: z.number().int().positive("Deve ser um número positivo"),
        subcomunidade_id: z.number().int().positive("A subcomunidade_id é obrigatória"),
        evento_proposto: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres")
    }),
    // Tipo subcomunidade
    z.object({
        tipo: z.literal('subcomunidade'),
        criador_id: z.number().int().positive("O criador_id deve ser um número positivo"),
        nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
        descricao: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres"),
        data_fim: z.string().min(1, "Data fim é obrigatória"),
        total_votos_necessarios: z.number().int().positive("Deve ser um número positivo"),
        subcomunidade_id: z.number().int().positive("A subcomunidade_id é obrigatória"),
        subcomunidade_proposta: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
        comunidade_pai_id: z.number().int().positive("A comunidade_pai_id é obrigatória")
    })
]);

// Verifica se os dados para votar são válidos
export const votarSchema = z.object({
    utilizador_id: z.number().int().positive("O utilizador_id deve ser um número positivo"),
    voto: z.enum(["sim", "nao", "neutro"], {
        message: "O voto deve ser: sim, nao ou neutro"
    })
});

// Verifica se o id da votação é válido (agora para número)
export const votacaoIdSchema = z.object({
    id: z.string().regex(/^\d+$/, "ID deve ser um número inteiro positivo")
});

// Verifica se os query params são válidos
export const votacaoQuerySchema = z.object({
    tipo: z.enum(["comunidade", "moderador", "evento", "subcomunidade"]).optional(),
    estado: z.enum(["ativa", "fechada", "aprovada", "rejeitada"]).optional()
});