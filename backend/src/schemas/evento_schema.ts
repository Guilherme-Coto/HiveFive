import { z } from 'zod';

//Verifica se os dados para criar o evento são válidos
export const eventoCreateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres"),
    duracao: z.coerce.number().positive("A duração deve ser um número positivo."),
    comunidadeId: z.coerce.number().int().positive("O evento deve ter uma comunidade"),
    data_inicio: z.string("Deve ser data"),
});

//Verifica se os dados para atualizar o evento são válidos
export const eventoUpdateSchema = z.object({
    nome: z.string().min(3, "Mínimo 3 caracteres").max(30, "Máximo 30 caracteres"),
    duracao: z.coerce.number().positive("A duração deve ser um número positivo."),
    data_inicio: z.string("Deve ser data"),
});

//Verifica se o id do evento é um número
export const eventoID = z.object({
    id: z.coerce.number({
        error: "O ID tem de ser um número válido",
    }).int().positive()
});

//Verifica se as informações para o chat é fácil
export const chatSchema = z.object({
    utilizador_id: z.coerce.number().int().positive("O evento deve ter um utilizador."),
    nome: z.string().min(3, "O nome do utilizador deve ter um nome com o mínimo de 3 caracteres."),
    mensagem: z.string().min(1, "A mensagem deve ter um mínimo de 1 caracter.")
})
