import { type Request, type Response } from 'express';
import * as notificacao_service from '../services/notificacao_service.js';
import { notificacaoCreateSchema } from '../schemas/notificacao_schema.js';

// Função principal: GET /notificacao?utilizador_id=1&lida=true
export const getAllNotificacoesController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const { utilizador_id, lida } = req.query;
    
    // Caso 1: Filtrar por utilizador e estado (lida/não lida)
    if (utilizador_id && lida !== undefined) {
        const id = parseInt(utilizador_id as string);
        if (isNaN(id)) return res.status(400).json({ error: "ID do utilizador inválido" });
        
        const lidaBool = lida === 'true';
        const notificacoes = lidaBool 
            ? await notificacao_service.findNotificacoesLidasByUtilizador(id)
            : await notificacao_service.findNotificacoesNaoLidasByUtilizador(id);
        return res.json(notificacoes);
    }
    
    // Caso 2: Filtrar apenas por utilizador
    if (utilizador_id) {
        const id = parseInt(utilizador_id as string);
        if (isNaN(id)) return res.status(400).json({ error: "ID do utilizador inválido" });
        
        const notificacoes = await notificacao_service.findNotificacoesByUtilizador(id);
        return res.json(notificacoes);
    }
    
    // Caso 3: Sem filtros, retorna todas
    const notificacoes = await notificacao_service.findAllNotificacoes();
    res.json(notificacoes);
};

// Função que chama o serviço de ir buscar uma notificação pelo ID (agora número)
export const getNotificacaoByIdController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
    }

    const notificacao = await notificacao_service.findNotificacaoById(id);
    if (!notificacao) return res.status(404).json({ error: "Notificação não encontrada" });

    if (req.user.id !== notificacao.utilizador_id) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode ver as notificações do seu próprio perfil." });
    }

    res.json(notificacao);
};

// Função que chama o serviço para criar uma notificação
export const createNotificacaoController = async (req: Request, res: Response) => {
    const result = notificacaoCreateSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }

    try {
        const { utilizador_id, tipo, titulo, mensagem, metadata } = result.data;
        const newNotificacao = await notificacao_service.createNotificacao(utilizador_id, tipo, titulo, mensagem, metadata);
        res.status(201).json(newNotificacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

// Função que chama o serviço para atualizar uma notificação
export const updateNotificacaoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
    }

    const notificacao = await notificacao_service.findNotificacaoById(id);
    if (!notificacao) return res.status(404).json({ error: "Notificação não encontrada" });

    if (req.user.id !== notificacao.utilizador_id) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar uma notificação do seu próprio perfil." });
    }

    try {
        const updates = req.body;
        const updated = await notificacao_service.updateNotificacao(id, updates);
        if (!updated) return res.status(404).json({ error: "Notificação não encontrada" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar" });
    }
};

// Função que chama o serviço para eliminar uma notificação
export const deleteNotificacaoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ error: "ID inválido" });
    }

    const notificacao = await notificacao_service.findNotificacaoById(id);
    if (!notificacao) return res.status(404).json({ error: "Notificação não encontrada" });

    if (req.user.id !== notificacao.utilizador_id) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode eliminar uma notificação do seu próprio perfil." });
    }

    try {
        await notificacao_service.deleteNotificacao(id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Notificação não encontrada" });
    }
};