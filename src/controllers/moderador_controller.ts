import { Request, Response } from 'express';
import * as moderador_service from '../services/moderador_service.js';

export const createModeradorController = async (req: Request, res: Response) => {
    try {
        const { id_utilizador, id_comunidade } = req.body;
        const novoMod = await moderador_service.adicionarModerador(id_utilizador, id_comunidade);
        res.status(201).json(novoMod);
    } catch (error) {
        res.status(400).json({ error: "Erro ao promover utilizador." });
    }
};

export const deleteModeradorController = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);
        const criador_elimindado = await moderador_service.removerModerador(id);
        res.status(200).json(criador_elimindado);
    } catch (error) {
        res.status(404).json({ error: "Registo não encontrado." });
    }
};

export const getModeradoresController = async (req: Request, res: Response) => {
    try {
        const id_comunidade = Number(req.params.id_comunidade);
        const mods = await moderador_service.listarModeradoresDaComunidade(id_comunidade);
        res.json(mods);
    } catch (error) {
        res.status(400).json({ error: "Erro ao listar." });
    }
};