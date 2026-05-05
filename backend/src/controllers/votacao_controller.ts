import { type Request, type Response } from 'express';
import * as votacao_service from '../services/votacao_service.js';
import { votacaoCreateSchema, votarSchema, votacaoID } from '../schemas/votacao_schema.js';

// ============================================================
// FUNÇÕES GERAIS
// ============================================================

// GET /votacao?tipo=comunidade&estado=ativa
export const getAllVotacoesController = async (req: Request, res: Response) => {
    const { tipo, estado } = req.query;
    
    const filtro: any = {};
    if (tipo && typeof tipo === 'string') filtro["metadata.tipo"] = tipo;
    if (estado && typeof estado === 'string') filtro["metadata.estado"] = estado;
    
    const votacoes = Object.keys(filtro).length === 0
        ? await votacao_service.findAllVotacoes()
        : await votacao_service.findVotacoesComFiltro(filtro);
    
    res.json(votacoes);
};

// GET /votacao/:id
export const getVotacaoByIdController = async (req: Request, res: Response) => {
    const result = votacaoID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const id = result.data.id;
    const votacao = await votacao_service.findVotacaoById(id);
    if (!votacao) return res.status(404).json({ error: "Votação não encontrada" });
    res.json(votacao);
};

// PUT /votacao/:id (atualizar - inclui fechar)
export const updateVotacaoController = async (req: Request, res: Response) => {
    const resultID = votacaoID.safeParse(req.params);
    if (!resultID.success) {
        return res.status(400).json({ errors: resultID.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    try {
        const id = resultID.data.id;
        const updates = req.body;
        
        const updated = await votacao_service.updateVotacao(id, updates);
        if (!updated) return res.status(404).json({ error: "Votação não encontrada" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar votação" });
    }
};

// DELETE /votacao/:id
export const deleteVotacaoController = async (req: Request, res: Response) => {
    const result = votacaoID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    try {
        await votacao_service.deleteVotacao(result.data.id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Votação não encontrada" });
    }
};

// POST /votacao/:id (votar)
export const votarController = async (req: Request, res: Response) => {
    const resultID = votacaoID.safeParse(req.params);    
    if (!resultID.success) {
        return res.status(400).json({ errors: resultID.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const resultBody = votarSchema.safeParse(req.body);
    if (!resultBody.success) {
        return res.status(400).json({ errors: resultBody.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    try {
        const votacao = await votacao_service.votar(resultID.data.id, resultBody.data.utilizador_id, resultBody.data.voto);
        res.status(200).json(votacao);
    } catch (error) {
        const err = error as Error;
        res.status(400).json({ error: err.message });
    }
};

// ============================================================
// VOTAÇÕES DE COMUNIDADE
// ============================================================

// GET /votacao/comunidade?estado=ativa
export const getVotacoesComunidadeController = async (req: Request, res: Response) => {
    const { estado } = req.query;
    
    const filtro: any = { "metadata.tipo": "comunidade" };
    if (estado && typeof estado === 'string') filtro["metadata.estado"] = estado;
    
    const votacoes = await votacao_service.findVotacoesComFiltro(filtro);
    res.json(votacoes);
};

// POST /votacao/comunidade
export const createVotacaoComunidadeController = async (req: Request, res: Response) => {
    const result = votacaoCreateSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    if (result.data.tipo !== 'comunidade') {
        return res.status(400).json({ error: "Tipo inválido para esta rota" });
    }

    try {
        const { criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_proposta } = result.data;
        const newVotacao = await votacao_service.createVotacaoComunidade(criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_proposta);
        res.status(201).json(newVotacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

// ============================================================
// VOTAÇÕES DE MODERADOR
// ============================================================

// GET /votacao/moderador?estado=ativa
export const getVotacoesModeradoresController = async (req: Request, res: Response) => {
    const { estado } = req.query;
    
    const filtro: any = { "metadata.tipo": "moderador" };
    if (estado && typeof estado === 'string') filtro["metadata.estado"] = estado;
    
    const votacoes = await votacao_service.findVotacoesComFiltro(filtro);
    res.json(votacoes);
};

// POST /votacao/moderador
export const createVotacaoModeradorController = async (req: Request, res: Response) => {
    const result = votacaoCreateSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    if (result.data.tipo !== 'moderador') {
        return res.status(400).json({ error: "Tipo inválido para esta rota" });
    }

    try {
        const { criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_id, candidato_id } = result.data;
        const newVotacao = await votacao_service.createVotacaoModerador(criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_id, candidato_id);
        res.status(201).json(newVotacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

// ============================================================
// VOTAÇÕES DE EVENTO
// ============================================================

// GET /votacao/evento?estado=ativa
export const getVotacoesEventosController = async (req: Request, res: Response) => {
    const { estado } = req.query;
    
    const filtro: any = { "metadata.tipo": "evento" };
    if (estado && typeof estado === 'string') filtro["metadata.estado"] = estado;
    
    const votacoes = await votacao_service.findVotacoesComFiltro(filtro);
    res.json(votacoes);
};

// POST /votacao/evento
export const createVotacaoEventoController = async (req: Request, res: Response) => {
    const result = votacaoCreateSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    if (result.data.tipo !== 'evento') {
        return res.status(400).json({ error: "Tipo inválido para esta rota" });
    }

    try {
        const { criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_id, evento_proposto } = result.data;
        const newVotacao = await votacao_service.createVotacaoEvento(criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_id, evento_proposto);
        res.status(201).json(newVotacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};