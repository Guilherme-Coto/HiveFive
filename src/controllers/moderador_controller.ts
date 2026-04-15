import { Request, Response } from 'express';
import * as moderador_service from '../services/moderador_service.js';
import { createModeradorSchema, idParamSchema, idComunidadeParamSchema} from '../schemas/moderador_schema.js';

export const createModeradorController = async (req: Request, res: Response) => {
    try {
        const body = createModeradorSchema.safeParse(req.body);
        if (!body.success) {
            return res.status(400).json({errors: body.error.issues.map((issue) => `${issue.path}: ${issue.message}`,),});
        }
        const novoMod = await moderador_service.adicionarModerador(body.data.id_utilizador, body.data.id_comunidade);
        res.status(201).json(novoMod);
    } catch (error) {
        res.status(400).json({ error: "Erro ao promover utilizador." });
    }
};

export const deleteModeradorController = async (req: Request, res: Response) => {
    try {
        const parametros = idParamSchema.safeParse(req.params);
        if (!parametros.success) {
            return res.status(400).json({ errors: parametros.error.issues.map(i => i.message) });
        }
        const criador_elimindado = await moderador_service.removerModerador(parametros.data.id);
        res.status(200).json(criador_elimindado);
    } catch (error) {
        res.status(404).json({ error: "Registo não encontrado." });
    }
};

export const getModeradoresController = async (req: Request, res: Response) => {
    try {
        const parametros = idComunidadeParamSchema.safeParse(req.params);
        if (!parametros.success) {
            return res.status(400).json({ errors: parametros.error.issues.map(i => i.message) });
        }
        const mods = await moderador_service.listarModeradoresDaComunidade(parametros.data.id_comunidade);
        res.json(mods);
    } catch (error) {
        res.status(400).json({ error: "Erro ao listar." });
    }
};