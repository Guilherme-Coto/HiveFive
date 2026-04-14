import { z } from 'zod';
export const userCreateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(20, "Máximo 20 caracteres"),
    email: z.email("Email inválido"),
    password: z
        .string()
        .min(8, "A password deve ter pelo menos 8 caracteres")
        .regex(/[A-Z]/, "Deve conter pelo menos uma letra maiúscula")
        .regex(/[0-9]/, "Deve conter pelo menos um número")
        .regex(/[^a-zA-Z0-9]/, "Deve conter pelo menos um símbolo"),
    avatar: z.string().url("O avatar deve ser um URL válido")..optional().or(z.literal(""))
});

export const userIdSchema = z.object({
    id: z.coerce.number().int().positive("O ID deve ser um número inteiro positivo")
});


export const loginUserSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "A password é obrigatória"),
});
