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
        comunidade_id: z.number().int().positive("A comunidade_id deve ser um número positivo"),
        candidato_id: z.number().int().positive("O candidato_id deve ser um número positivo")
    }),
    // Tipo evento
    z.object({
        tipo: z.literal('evento'),
        criador_id: z.number().int().positive("O criador_id deve ser um número positivo"),
        nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
        descricao: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres"),
        data_fim: z.string().min(1, "Data fim é obrigatória"),
        total_votos_necessarios: z.number().int().positive("Deve ser um número positivo"),
        comunidade_id: z.number().int().positive("A comunidade_id deve ser um número positivo"),
        evento_proposto: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres")
    })
]);

// Verifica se os dados para votar são válidos
export const votarSchema = z.object({
    utilizador_id: z.number().int().positive("O utilizador_id deve ser um número positivo"),
    voto: z.enum(["sim", "nao", "neutro"], {
        message: "O voto deve ser: sim, nao ou neutro"
    })
});

// Verifica se o id da votação é válido
export const votacaoID = z.object({
    id: z.string().min(1, "O ID não pode estar vazio")
});

// Verifica se os query params são válidos
export const votacaoQuerySchema = z.object({
    tipo: z.enum(["comunidade", "moderador", "evento"]).optional(),
    estado: z.enum(["ativa", "fechada", "aprovada", "rejeitada"]).optional()
});