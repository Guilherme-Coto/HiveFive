import { type Request, type Response } from 'express';
import * as votacao_service from '../services/votacao_service.js';

//Função que chama o serviço de ir buscar todas as votações
export const getVotacoesController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findAllVotacoes();
    res.json(votacoes);
};

//Função que chama o serviço de ir buscar votações ativas
export const getVotacoesAtivasController = async (req: Request, res: Response) => {
    const votacoes = await votacao_service.findVotacoesAtivas();
    res.json(votacoes);
};

//Função que chama o serviço para criar uma votação
export const createVotacaoController = async (req: Request, res: Response) => {
    try {
        const { criador_id, nome, descricao, data_fim, total_votos_necessarios } = req.body;
        const newVotacao = await votacao_service.createVotacao(criador_id, nome, descricao, data_fim, total_votos_necessarios);
        res.status(201).json(newVotacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para votar
export const votarController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        const { utilizador_id, voto } = req.body;
        const votacao = await votacao_service.votar(id, utilizador_id, voto);
        res.status(200).json(votacao);
    } catch(error){
        const err = error as Error;
        res.status(400).json({ error: err.message });
    }
};

//Função que chama o serviço para fechar uma votação
export const fecharVotacaoController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        const votacao = await votacao_service.fecharVotacao(id);
        res.status(200).json(votacao);
    } catch(error){
        res.status(404).json({ error: "Votação não encontrada" });
    }
};

//Função que chama o serviço para eliminar uma votação
export const eliminarVotacaoController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        await votacao_service.deleteVotacao(id);
        res.status(204).send();
    } catch(error){
        res.status(404).json({ error: "Votação não encontrada" });
    }
};