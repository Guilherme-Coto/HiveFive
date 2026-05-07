import { type Request, type Response } from 'express';
import * as criador_service from '../services/criador_service.js';
import * as membro_service from '../services/membro_service.js';
import { createCriadorSchema, idParamSchema, idComunidadeParamSchema} from '../schemas/criador_schema.js';

export const createCriadorController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(Number(req.body.id_utilizador) as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar o seu próprio perfil." });
    }
    const eMembro = await membro_service.findMembroCom(req.user.id, Number(req.body.id_comunidade))
    if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence a esta comunidade."
            });
        }
    try {
        const body = createCriadorSchema.safeParse(req.body);
        if (!body.success) {
            return res.status(400).json({errors: body.error.issues.map((issue) => `${issue.path}: ${issue.message}`,),});
        }
        const newCriador = await criador_service.adicionarCriador(body.data.id_utilizador, body.data.id_comunidade);
        res.status(201).json(newCriador);
    } catch (error) {
        res.status(400).json({ error: "Erro ao criar criador." });
    }
};

export const deleteCriadorController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const criador = await criador_service.findCriadorById(Number(req.params.id))
    if (!criador){
         res.status(404).json({ error: "Registo não encontrado." });
        }
    const requestedId = parseInt(criador.id_utilizador as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar o seu próprio perfil." });
    }
    try {
        const parametros = idParamSchema.safeParse(req.params);
        if (!parametros.success) {
            return res.status(400).json({ errors: parametros.error.issues.map(i => i.message) });
        }
        const criador_removido = await criador_service.removerCriador(parametros.data.id);
        res.status(200).json(criador_removido);
    } catch (error) {
        res.status(404).json({ error: "Registo não encontrado." });
    }
};

export const getCriadorController = async (req: Request, res: Response) => {
    try {
        const parametros = idComunidadeParamSchema.safeParse(req.params);
        console.log(parametros)
        if (!parametros.success) {
            return res.status(400).json({ errors: parametros.error.issues.map(i => i.message) });
        }
        const criador = await criador_service.listarCriador(parametros.data.id_comunidade);
        res.json(criador);
    } catch (error) {
        console.log(error.message)
        res.status(400).json({ error: "Erro ao listar." });
    }
};

export const getTodosCriadorController = async (req: Request, res: Response) => {
        if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
        const criadores = await criador_service.listarTodosCriador();
        res.json(criadores);
}