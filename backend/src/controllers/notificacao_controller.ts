import { type Request, type Response } from 'express';
import * as notificacao_service from '../services/notificacao_service.js';
import { notificacaoCreateSchema, notificacaoID } from '../schemas/notificacao_schema.js';

// GET /notificacao
export const getAllNotificacoesController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const { utilizador_id, lida } = req.query;

    if (utilizador_id && lida !== undefined) {
        const id = Number(utilizador_id);
        if (isNaN(id)) return res.status(400).json({ error: "ID do utilizador inválido" });

        const lidaBool = lida === 'true';

        const notificacoes = lidaBool
            ? await notificacao_service.findNotificacoesLidasByUtilizador(id)
            : await notificacao_service.findNotificacoesNaoLidasByUtilizador(id);

        return res.json(notificacoes);
    }

    if (utilizador_id) {
        const id = Number(utilizador_id);
        if (isNaN(id)) return res.status(400).json({ error: "ID do utilizador inválido" });

        const notificacoes = await notificacao_service.findNotificacoesByUtilizador(id);
        return res.json(notificacoes);
    }

    const notificacoes = await notificacao_service.findAllNotificacoes();
    return res.json(notificacoes);
};

// GET /notificacao/:id
export const getNotificacaoByIdController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const result = notificacaoID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }

    const notificacao = await notificacao_service.findNotificacaoById(result.data.id);

    if (!notificacao) {
        return res.status(404).json({ error: "Notificação não encontrada" });
    }

    if (req.user.id !== notificacao.utilizador_id) {
        return res.status(403).json({
            error: "Acesso negado. Apenas pode ver as suas notificações."
        });
    }

    return res.json(notificacao);
};

// POST
export const createNotificacaoController = async (req: Request, res: Response) => {
    const result = notificacaoCreateSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }

    try {
        const { utilizador_id, tipo, titulo, mensagem, metadata } = result.data;

        const newNotificacao = await notificacao_service.createNotificacao(
            utilizador_id,
            tipo,
            titulo,
            mensagem,
            metadata
        );

        return res.status(201).json(newNotificacao);

    } catch {
        return res.status(400).json({ error: "Invalid data" });
    }
};

// PUT
export const updateNotificacaoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const result = notificacaoID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }

    const notificacao = await notificacao_service.findNotificacaoById(result.data.id);

    if (!notificacao) {
        return res.status(404).json({ error: "Notificação não encontrada" });
    }

    if (req.user.id !== notificacao.utilizador_id) {
        return res.status(403).json({
            error: "Acesso negado. Apenas pode atualizar as suas notificações."
        });
    }

    try {
        const updated = await notificacao_service.updateNotificacao(
            result.data.id.toString(),
            req.body
        );

        if (!updated) {
            return res.status(404).json({ error: "Notificação não encontrada" });
        }

        return res.json(updated);

    } catch {
        return res.status(400).json({ error: "Erro ao atualizar" });
    }
};

// DELETE
export const deleteNotificacaoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const result = notificacaoID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }

    const notificacao = await notificacao_service.findNotificacaoById(result.data.id);

    if (!notificacao) {
        return res.status(404).json({ error: "Notificação não encontrada" });
    }

    if (req.user.id !== notificacao.utilizador_id) {
        return res.status(403).json({
            error: "Apenas pode apagar as suas notificações."
        });
    }

    try {
        await notificacao_service.deleteNotificacao(result.data.id.toString());
        return res.status(204).send();

    } catch {
        return res.status(404).json({ error: "Notificação não encontrada" });
    }
};