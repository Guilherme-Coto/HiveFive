import { z } from 'zod';

//Verifica se os dados para criar uma votação de abertura de comunidade são válidos
export const votacaoComunidadeCreateSchema = z.object({
    criador_id: z.number().int().positive("O criador_id deve ser um número positivo"),
    nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
    descricao: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres"),
    data_fim: z.string().min(1, "Data fim é obrigatória"),
    total_votos_necessarios: z.number().int().positive("Deve ser um número positivo"),
    comunidade_proposta: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres")
});

//Verifica se os dados para criar uma votação para moderador são válidos
export const votacaoModeradorCreateSchema = z.object({
    criador_id: z.number().int().positive("O criador_id deve ser um número positivo"),
    nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
    descricao: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres"),
    data_fim: z.string().min(1, "Data fim é obrigatória"),
    total_votos_necessarios: z.number().int().positive("Deve ser um número positivo"),
    comunidade_id: z.number().int().positive("O comunidade_id deve ser um número positivo"),
    candidato_id: z.number().int().positive("O candidato_id deve ser um número positivo")
});

//Verifica se os dados para criar uma votação para dar início a um evento são válidos
export const votacaoEventoCreateSchema = z.object({
    criador_id: z.number().int().positive("O criador_id deve ser um número positivo"),
    nome: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres"),
    descricao: z.string().min(10, "Mínimo 10 caracteres").max(500, "Máximo 500 caracteres"),
    data_fim: z.string().min(1, "Data fim é obrigatória"),
    total_votos_necessarios: z.number().int().positive("Deve ser um número positivo"),
    comunidade_id: z.number().int().positive("O comunidade_id deve ser um número positivo"),
    evento_proposto: z.string().min(3, "Mínimo 3 caracteres").max(100, "Máximo 100 caracteres")
});

//Verifica se os dados para registar um voto são válidos
export const votarSchema = z.object({
    utilizador_id: z.number().int().positive("O utilizador_id deve ser um número positivo"),
    voto: z.enum(["sim", "nao", "neutro"], {
        message: "O voto deve ser: sim, nao ou neutro"
    })
});

//Verifica se o id da votação é válido
export const votacaoID = z.object({
    id: z.string().min(1, "O ID não pode estar vazio")
});