import { Request, Response } from 'express';
import * as moderador_service from '../services/moderador_service.js';
import * as membro_service from '../services/membro_service.js';
import { createModeradorSchema, idParamSchema } from '../schemas/moderador_schema.js';

export const createModeradorController = async (req: Request,res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const bodyResult = createModeradorSchema.safeParse(req.body);

        if (!bodyResult.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: bodyResult.error.issues
            });
        }

        const requestedId = bodyResult.data.id_utilizador;

        if (req.user.id !== requestedId) {
            return res.status(403).json({
                error: "Apenas pode promover-se a si próprio."
            });
        }

        let eMembro = null;

        if (bodyResult.data.id_comunidade) {
            eMembro = await membro_service.findMembroCom(req.user.id,bodyResult.data.id_comunidade);
        }

        if (!eMembro && bodyResult.data.id_subcomunidade) {
            eMembro = await membro_service.findMembroSub(req.user.id,bodyResult.data.id_subcomunidade);
        }

        if (!eMembro) {
            return res.status(403).json({
                error: "Não pertence a esta comunidade."
            });
        }

        const novoMod = await moderador_service.adicionarModerador(bodyResult.data.id_utilizador,bodyResult.data.id_comunidade || null,bodyResult.data.id_subcomunidade || null);

        return res.status(201).json({
            message: "Moderador criado com sucesso.",
            data: novoMod
        });

    } catch {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

export const deleteModeradorController = async (req: Request,res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const parametros = idParamSchema.safeParse(req.params);

        if (!parametros.success) {
            return res.status(400).json({
                error: "Parâmetros inválidos.",
                details: parametros.error.issues
            });
        }

        const moderador = await moderador_service.findModeradorById(parametros.data.id);

        if (!moderador) {
            return res.status(404).json({
                error: "Moderador não encontrado."
            });
        }

        if (req.user.id !== moderador.id_utilizador) {
            return res.status(403).json({
                error: "Apenas pode remover o seu próprio perfil."
            });
        }

        const moderador_eliminado = await moderador_service.removerModerador(parametros.data.id);

        return res.status(200).json({
            message: "Moderador removido com sucesso.",
            data: moderador_eliminado
        });

    } catch {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

export const getModeradorController = async (req: Request,res: Response) => {
    try {
        const result = idParamSchema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                error: "Parâmetros inválidos.",
                details: result.error.issues
            });
        }

        const moderador = await moderador_service.findModeradorById(result.data.id);

        if (!moderador) {
            return res.status(404).json({
                error: "Moderador não encontrado."
            });
        }

        return res.status(200).json(moderador);

    } catch {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};