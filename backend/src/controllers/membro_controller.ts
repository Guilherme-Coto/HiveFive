import { type Request, type Response } from 'express';
import * as membro_service from '../services/membro_service.js';
import { membroSchema } from '../schemas/membro_schema.js';

// JOIN comunidade
export const joinUtilizadorToComunidadeController = async (req: Request,res: Response) => {
    return joinUtilizadorToComunidadeRealController(req,res,"comunidade");
};

// JOIN subcomunidade
export const joinUtilizadorToSubComunidadeController = async (req: Request,res: Response) => {
    return joinUtilizadorToComunidadeRealController(req,res,"subcomunidade");
};

// REAL JOIN
export const joinUtilizadorToComunidadeRealController = async (req: Request,res: Response,tipo: string) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const parsed = membroSchema.safeParse(req.body);

        if (!parsed.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsed.error.issues
            });
        }

        const requestedId = parsed.data.id_utilizador;

        if (req.user.id !== requestedId) {
            return res.status(403).json({
                error: "Apenas pode adicionar-se a si próprio."
            });
        }

        const registo_membro =
            await membro_service.joinUtilizadorToComunidade(
                parsed.data.id_utilizador,
                parsed.data.id_comunidade,
                tipo
            );

        return res.status(201).json({
            message: "Entrada na comunidade realizada com sucesso.",
            data: registo_membro
        });

    } catch (error) {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

// UNJOIN comunidade
export const unjoinUtilizadorToComunidadeController = async (req: Request,res: Response) => {
    return unjoinUtilizadorToComunidadeRealController(req,res,"comunidade");
};

// UNJOIN subcomunidade
export const unjoinUtilizadorToSubComunidadeController = async (req: Request,res: Response) => {
    return unjoinUtilizadorToComunidadeRealController(req,res,"subcomunidade");
};

// REAL UNJOIN
export const unjoinUtilizadorToComunidadeRealController = async (req: Request,res: Response,tipo: string) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const parsed = membroSchema.safeParse(req.body);

        if (!parsed.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsed.error.issues
            });
        }

        const requestedId = parsed.data.id_utilizador;

        if (req.user.id !== requestedId) {
            return res.status(403).json({
                error: "Apenas pode remover-se a si próprio."
            });
        }

        const registo_membro =
            await membro_service.unjoinUtilizadorToComunidade(
                parsed.data.id_utilizador,
                parsed.data.id_comunidade,
                tipo
            );

        return res.status(200).json({
            message: "Saiu da comunidade com sucesso.",
            data: registo_membro
        });

    } catch (error) {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};