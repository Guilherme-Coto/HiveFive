import { type Request, type Response } from 'express';
import * as criador_service from '../services/criador_service.js';
import * as membro_service from '../services/membro_service.js';
import { createCriadorSchema, idParamSchema, idComunidadeParamSchema} from '../schemas/criador_schema.js';

export const createCriadorController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const bodyResult = createCriadorSchema.safeParse(req.body);
    if (!bodyResult.success) {
        return res.status(400).json({
            errors: bodyResult.error.issues.map(i => i.message)
        });
    }

    const requestedId = bodyResult.data.id_utilizador;

    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode criar como o seu próprio utilizador." });
    }

    let eMembro = null;

    if (bodyResult.data.id_comunidade) {
        eMembro = await membro_service.findMembroCom(req.user.id, bodyResult.data.id_comunidade);
    }

    if (!eMembro && bodyResult.data.id_subcomunidade) {
        eMembro = await membro_service.findMembroSub(req.user.id, bodyResult.data.id_subcomunidade);
    }

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence a esta comunidade."
        });
    }

    try {
        const newCriador = await criador_service.adicionarCriador(
            bodyResult.data.id_utilizador,
            bodyResult.data.id_comunidade || null,
            bodyResult.data.id_subcomunidade || null
        );

        res.status(201).json(newCriador);
    } catch (error) {
        res.status(400).json({ error: "Erro ao criar criador." });
    }
};

export const deleteCriadorController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const paramsResult = idParamSchema.safeParse(req.params);
    if (!paramsResult.success) {
        return res.status(400).json({
            errors: paramsResult.error.issues.map(i => i.message)
        });
    }

    const criador = await criador_service.findCriadorById(paramsResult.data.id);

    if (!criador) {
        return res.status(404).json({ error: "Registo não encontrado." });
    }

    const requestedId = criador.id_utilizador;

    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode eliminar o seu próprio perfil." });
    }

    try {
        const criador_removido = await criador_service.removerCriador(paramsResult.data.id);
        res.status(200).json(criador_removido);
    } catch (error) {
        res.status(404).json({ error: "Registo não encontrado." });
    }
};

export const getCriadorController = async (req: Request, res: Response) => {
    try {
        const parametros = idComunidadeParamSchema.safeParse(req.params);

        if (!parametros.success) {
            return res.status(400).json({
                errors: parametros.error.issues.map(i => i.message)
            });
        }

        const criador = await criador_service.listarCriador(parametros.data.id_comunidade);
        res.json(criador);

    } catch (error) {
        res.status(400).json({ error: "Erro ao listar." });
    }
};

export const getTodosCriadorController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const criadores = await criador_service.listarTodosCriador();
    res.json(criadores);
};