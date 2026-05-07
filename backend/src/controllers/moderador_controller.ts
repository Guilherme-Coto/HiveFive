import { Request, Response } from 'express';
import * as moderador_service from '../services/moderador_service.js';
import * as membro_service from '../services/membro_service.js';
import { createModeradorSchema, idParamSchema, idComunidadeParamSchema} from '../schemas/moderador_schema.js';

export const createModeradorController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(Number(req.body.id_utilizador) as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar o seu próprio perfil." });
    }
    let eMembro = null;

    if (req.body.id_comunidade) {
        eMembro = await membro_service.findMembroCom(req.user.id, Number(req.body.id_comunidade));
     }
    if (!eMembro && req.body.id_subcomunidade) {
        eMembro = await membro_service.findMembroSub(req.user.id, Number(req.body.id_subcomunidade));
    }
    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence a esta comunidade."
           });
       }
    try {
        const body = req.body;
        const novoMod = await moderador_service.adicionarModerador(body.id_utilizador, body.id_comunidade || null, body.id_subcomunidade || null);
        res.status(201).json(novoMod);
    } catch (error) {
        res.status(400).json({ error: "Erro ao promover utilizador." });
    }
};

export const deleteModeradorController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const moderador = await moderador_service.findModeradorById(Number(req.params.id))
    if (!moderador){
         res.status(404).json({ error: "Registo não encontrado." });
        }
    const requestedId = parseInt(moderador.id_utilizador as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode eliminar o seu próprio perfil." });
    }
    try {
        const parametros = idParamSchema.safeParse(req.params);
        if (!parametros.success) {
            return res.status(400).json({ errors: parametros.error.issues.map(i => i.message) });
        }
        const moderador_eliminado = await moderador_service.removerModerador(parametros.data.id);
        res.status(200).json(moderador_eliminado);
    } catch (error) {
        res.status(404).json({ error: "Registo não encontrado." });
    }
};

export const getModeradoresController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    let eMembro = null;

    if (req.params.id_comunidade) {
        eMembro = await membro_service.findMembroCom(req.user.id, Number(req.params.id_comunidade));
     }
    if (!eMembro) {
        eMembro = await membro_service.findMembroSub(req.user.id, Number(req.params.id_comunidade));
    }
    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence a esta comunidade."
           });
       }
    try {
        const parametros = Number(req.params.id);
        const mods = await moderador_service.listarModeradoresDaComunidade(parametros.id_comunidade);
        res.json(mods);
    } catch (error) {
        console.log(error.message)
        res.status(400).json({ error: "Erro ao listar." });
    }
};

export const getModeradorController = async (req: Request, res: Response) => {
    const result = idParamSchema.safeParse(req.params);

    const moderador = await moderador_service.findModeradorById(result.data.id);
    res.status(200).json(moderador);
}