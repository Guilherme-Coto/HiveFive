import { type Request, type Response } from 'express';
import * as votacao_service from '../services/votacao_service.js';


export const getAllVotacoesController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findAllVotacoes();
    res.json(votacoes);
};

export const getVotacaoByIdController = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const votacao = await votacao_service.findVotacaoById(id);
    if (!votacao) return res.status(404).json({ error: "Votação não encontrada" });
    res.json(votacao);
};

export const updateVotacaoController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const updates = req.body;
        const updated = await votacao_service.updateVotacao(id, updates);
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar votação" });
    }
};

export const deleteVotacaoController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        await votacao_service.deleteVotacao(id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Votação não encontrada" });
    }
};

export const votarController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const { utilizador_id, voto } = req.body;
        const votacao = await votacao_service.votar(id, utilizador_id, voto);
        res.status(200).json(votacao);
    } catch (error) {
        const err = error as Error;
        res.status(400).json({ error: err.message });
    }
};

export const fecharVotacaoController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const votacao = await votacao_service.fecharVotacao(id);
        res.status(200).json(votacao);
    } catch (error) {
        res.status(404).json({ error: "Votação não encontrada" });
    }
};


export const getVotacoesComunidadeController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesByTipo('comunidade');
    res.json(votacoes);
};

export const getVotacoesComunidadeAtivasController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesAtivasByTipo('comunidade');
    res.json(votacoes);
};

export const getVotacoesComunidadeTerminadasController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesTerminadasByTipo('comunidade');
    res.json(votacoes);
};

export const createVotacaoComunidadeController = async (req: Request, res: Response) => {
    try {
        const { criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_proposta } = req.body;
        const newVotacao = await votacao_service.createVotacaoComunidade(criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_proposta);
        res.status(201).json(newVotacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};


export const getVotacoesModeradoresController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesByTipo('moderador');
    res.json(votacoes);
};

export const getVotacoesModeradoresAtivasController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesAtivasByTipo('moderador');
    res.json(votacoes);
};

export const getVotacoesModeradoresTerminadasController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesTerminadasByTipo('moderador');
    res.json(votacoes);
};

export const createVotacaoModeradorController = async (req: Request, res: Response) => {
    try {
        const { criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_id, candidato_id } = req.body;
        const newVotacao = await votacao_service.createVotacaoModerador(criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_id, candidato_id);
        res.status(201).json(newVotacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};


export const getVotacoesEventosController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesByTipo('evento');
    res.json(votacoes);
};

export const getVotacoesEventosAtivasController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesAtivasByTipo('evento');
    res.json(votacoes);
};

export const getVotacoesEventosTerminadasController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesTerminadasByTipo('evento');
    res.json(votacoes);
};

export const createVotacaoEventoController = async (req: Request, res: Response) => {
    try {
        const { criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_id, evento_proposto } = req.body;
        const newVotacao = await votacao_service.createVotacaoEvento(criador_id, nome, descricao, data_fim, total_votos_necessarios, comunidade_id, evento_proposto);
        res.status(201).json(newVotacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};