import { type Request, type Response } from 'express';
import * as comentario_service from '../services/comentario_service.js';
import * as publicacao_service from '../services/publicacao_service.js';
import * as membro_service from '../services/membro_service.js';
import {
    utilizadorId,
    comentarioId,
    comentarioCreateSchema,
    comentarioUpdateSchema
} from '../schemas/comentario_schema.js';


// GET todos comentários
export const getComentarioController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const comentario = await comentario_service.findAllComentarios();

        return res.status(200).json(comentario);

    } catch (error) {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};


// POST criar comentário
export const createComentarioController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        if (!req.is("application/json")) {
            return res.status(415).json({
                error: "Content-Type deve ser application/json."
            });
        }

        const parsedUser = utilizadorId.safeParse({ id: req.body.utilizadorId });

        if (!parsedUser.success) {
            return res.status(400).json({
                error: "Utilizador inválido.",
                details: parsedUser.error.issues
            });
        }

        if (req.user.id !== parsedUser.data.id) {
            return res.status(403).json({
                error: "Não pode criar comentários neste utilizador."
            });
        }

        const publicacao = await publicacao_service.findPublicacaoById(req.body.publicacaoId);

        if (!publicacao) {
            return res.status(404).json({
                error: "Publicação não encontrada."
            });
        }

        let eMembro = null;

        if (publicacao.comunidadeId) {
            eMembro = await membro_service.findMembroCom(
                req.user.id,
                Number(publicacao.comunidadeId)
            );
        }

        if (!eMembro && publicacao.subComunidadeId) {
            eMembro = await membro_service.findMembroSub(
                req.user.id,
                Number(publicacao.subComunidadeId)
            );
        }

        if (!eMembro) {
            return res.status(403).json({
                error: "Não pertence à comunidade desta publicação."
            });
        }

        const parsed = comentarioCreateSchema.safeParse(req.body);

        if (!parsed.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsed.error.issues
            });
        }

        const newComentario = await comentario_service.createComentario(
            parsed.data.comentario,
            parsed.data.publicacaoId,
            parsed.data.utilizadorId
        );

        return res.status(201).json({
            message: "Comentário criado com sucesso.",
            data: newComentario
        });

    } catch (error) {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};


// PUT atualizar comentário
export const atualizarComentarioController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const parsedId = comentarioId.safeParse(req.params);

        if (!parsedId.success) {
            return res.status(400).json({
                error: "ID inválido.",
                details: parsedId.error.issues
            });
        }

        const comentarioID = parsedId.data.id;

        const comentarioBD = await comentario_service.findComentarioById(comentarioID);

        if (!comentarioBD) {
            return res.status(404).json({
                error: "Comentário não encontrado."
            });
        }

        if (req.user.id !== comentarioBD.utilizadorId) {
            return res.status(403).json({
                error: "Só pode atualizar os seus próprios comentários."
            });
        }

        const publicacao = await publicacao_service.findPublicacaoById(comentarioBD.publicacaoId);

        if (!publicacao) {
            return res.status(404).json({
                error: "Publicação não encontrada."
            });
        }

        let eMembro = null;

        if (publicacao.comunidadeId) {
            eMembro = await membro_service.findMembroCom(
                req.user.id,
                Number(publicacao.comunidadeId)
            );
        }

        if (!eMembro && publicacao.subComunidadeId) {
            eMembro = await membro_service.findMembroSub(
                req.user.id,
                Number(publicacao.subComunidadeId)
            );
        }

        if ((publicacao.comunidadeId || publicacao.subComunidadeId) && !eMembro) {
            return res.status(403).json({
                error: "Não pertence à comunidade desta publicação."
            });
        }

        const parsedBody = comentarioUpdateSchema.safeParse(req.body);

        if (!parsedBody.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsedBody.error.issues
            });
        }

        const { comentario } = parsedBody.data;

        const updated = await comentario_service.updateComentario(
            comentarioID,
            comentario
        );

        return res.status(200).json({
            message: "Comentário atualizado com sucesso.",
            data: updated
        });

    } catch (error) {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};


// DELETE comentário
export const eliminarComentarioController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const parsedId = comentarioId.safeParse(req.params);

        if (!parsedId.success) {
            return res.status(400).json({
                error: "ID inválido.",
                details: parsedId.error.issues
            });
        }

        const comentarioID = parsedId.data.id;

        const comentarioBD = await comentario_service.findComentarioById(comentarioID);

        if (!comentarioBD) {
            return res.status(404).json({
                error: "Comentário não encontrado."
            });
        }

        if (req.user.id !== comentarioBD.utilizadorId) {
            return res.status(403).json({
                error: "Só pode eliminar os seus próprios comentários."
            });
        }

        const publicacao = await publicacao_service.findPublicacaoById(comentarioBD.publicacaoId);

        if (!publicacao) {
            return res.status(404).json({
                error: "Publicação não encontrada."
            });
        }

        let eMembro = null;

        if (publicacao.comunidadeId) {
            eMembro = await membro_service.findMembroCom(
                req.user.id,
                Number(publicacao.comunidadeId)
            );
        }

        if (!eMembro && publicacao.subComunidadeId) {
            eMembro = await membro_service.findMembroSub(
                req.user.id,
                Number(publicacao.subComunidadeId)
            );
        }

        if ((publicacao.comunidadeId || publicacao.subComunidadeId) && !eMembro) {
            return res.status(403).json({
                error: "Não pertence à comunidade desta publicação."
            });
        }

        const deleted = await comentario_service.deleteComentario(comentarioID);

        return res.status(200).json({
            message: "Comentário eliminado com sucesso.",
            data: deleted
        });

    } catch (error) {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};


// GET comentário por ID
export const getComentarioByIdController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const result = comentarioId.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                error: "ID inválido.",
                details: result.error.issues
            });
        }

        const comentario = await comentario_service.findComentarioById(result.data.id);

        if (!comentario) {
            return res.status(404).json({
                error: "Comentário não encontrado."
            });
        }

        return res.status(200).json(comentario);

    } catch (error) {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};