import { z } from 'zod';

//Verifica se os dados para criar o comentário são válidos
export const comentarioCreateSchema = z.object({
    comentario: z.string().min(3, "Mínimo 3 caracteres").max(500, "Máximo 500 caracteres"),
    
    publicacaoId:  z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive(),

    utilizadorId: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
    
});

//Verifica se o id da comunidade é um número
export const utilizadorId = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});

//Verifica se o id do utilizador é um número
export const publicacaoId = z.object({
    publicacaoId: z.coerce.number().int().positive({
        error: "O ID tem de ser um número válido",
    })
});

export const comentarioId = z.object({
    id: z.coerce.number().int().positive({
        error: "O ID tem de ser um número válido",
    })
});