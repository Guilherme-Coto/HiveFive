import { type Request, type Response } from 'express';
import * as membro_service from '../services/membro_service.js'
import { membroSchema } from '../schemas/membro_schema.js';

//Função que chama o serviço para juntar alguém a uma dada comunidade
export const joinUtilizadorToComunidadeController = async(req: Request, res: Response) => {
    joinUtilizadorToComunidadeRealController(req, res, "comunidade");
}

//Função que chama o serviço para juntar alguém a uma dada subcomunidade
export const joinUtilizadorToSubComunidadeController = async(req: Request, res: Response) => {
    joinUtilizadorToComunidadeRealController(req, res, "subcomunidade");
}

//Função real que chama o serviço para juntar um utilizador a uma comunidade
export const joinUtilizadorToComunidadeRealController = async(req: Request, res: Response, tipo: String) => {
    const result = membroSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(result.data.id_utilizador as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas é permitido adicionares-te a ti próprio a uma comunidade." });
    }
    try{
        const result = membroSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const registo_membro = await membro_service.joinUtilizadorToComunidade(result.data.id_utilizador, result.data.id_comunidade, String(tipo));
        res.status(201).json(registo_membro);
    }
    catch(error){
        res.status(404).json({ error: "Utilizador ou comunidade não encontrado"})
    }  
}

//Função que chama o serviço para ir buscar os membros de uma comunidade
export const getMembrosFromComunidadeController = async(req: Request, res: Response) => {
    getRealMembrosFromComunidadeController(req,res,"comunidade");
}

//Função que chama o serviço para ir buscar os membros de uma subcomunidade
export const getMembrosFromSubComunidadeController = async(req: Request, res: Response) => {
    getRealMembrosFromComunidadeController(req,res,"subcomunidade");
}

//Função que chama o serviço real de ver os membros de uma comunidade ou subcomunidade
export const getRealMembrosFromComunidadeController = async(req: Request, res: Response, tipo: string) => {
    try{
        const id = Number(req.params.id);
        const membros = await membro_service.listAllComunitidadesMembros(id, tipo);
        res.status(200).json(membros);
    }
    catch(error){
        res.status(404).json({ error: "Comunidade não encontrada"});
    }
}

