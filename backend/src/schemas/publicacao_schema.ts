import { z } from "zod";

export const publicacaoCreateSchema = z.object({
    mensagem: z.string().max(500, "Máximo de 500 caracteres.").trim(),

    comunidadeId: z.coerce.number({
        error: "O ID da comunidade tem de ser um número válido",
    }).int().positive().optional(),

    subComunidadeId: z.coerce.number({
        error: "O ID da subcomunidade tem de ser um número válido",
    }).int().positive().optional(),

    utilizadorId: z.coerce.number({
        error: "O ID do utilizador tem de ser um número válido",
    }).int().positive(),

    tipo: z.string(),
    midia: z.string()
}).refine((data) => {
    const hasComunidade = !!data.comunidadeId;
    const hasSub = !!data.subComunidadeId;

    return hasComunidade !== hasSub; // apenas um
}, {
    message: "Deve enviar comunidadeId OU subComunidadeId (apenas um)",
    path: ["comunidadeId"]
});