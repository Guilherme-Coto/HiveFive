import { type Request, type Response } from 'express';
import * as criador_service from '../services/criador_service.js';

export const createCriadorController = async (req: Request, res: Response) => {
    try {
        const { id_utilizador, id_comunidade } = req.body;
        const newCriador = await criador_service.adicionarModerador(id_utilizador, id_comunidade);
        res.status(201).json(newCriador);adici
    } catch (error) {
        res.status(400).json({ error: "Erro ao criar criador." });
    }
};

export const deleteCriadorController = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);
        const criador_removido = await criador_service.removerModerador(id);
        res.status(200).json(criador_removido);
    } catch (error) {
        res.status(404).json({ error: "Registo não encontrado." });
    }
};

export const getCriadorController = async (req: Request, res: Response) => {
    try {
        const id_comunidade = Number(req.params.id_comunidade);
        const criador = await criador_service.listarCriador(id_comunidade);
        res.json(criador);
    } catch (error) {
        res.status(400).json({ error: "Erro ao listar." });
    }
};