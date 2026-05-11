import { type Request, type Response } from 'express';
import * as membro_service from '../services/membro_service.js'
import { membroSchema, comunidadeID } from '../schemas/membro_schema.js';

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

        const resultID = comunidadeID.safeParse(req.params);
        
        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const registo_membro = await membro_service.joinUtilizadorToComunidade(result.data.id_utilizador, resultID.data.id, String(tipo));
        res.status(201).json(registo_membro);
    }
    catch(error){
        res.status(404).json({ error: "Utilizador ou comunidade não encontrado"})
    }  
}

//Função que chama o serviço para juntar alguém a uma dada comunidade
export const unjoinUtilizadorToComunidadeController = async(req: Request, res: Response) => {
    unjoinUtilizadorToComunidadeRealController(req, res, "comunidade");
}

//Função que chama o serviço para juntar alguém a uma dada subcomunidade
export const unjoinUtilizadorToSubComunidadeController = async(req: Request, res: Response) => {
    unjoinUtilizadorToComunidadeRealController(req, res, "subcomunidade");
}

//Função real que chama o serviço para juntar um utilizador a uma comunidade
export const unjoinUtilizadorToComunidadeRealController = async(req: Request, res: Response, tipo: String) => {
    try{
        const result = membroSchema.safeParse(req.body);
    

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const resultID = comunidadeID.safeParse(req.params);
        
        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const registo_membro = await membro_service.unjoinUtilizadorToComunidade(result.data.id_utilizador, resultID.data.id_comunidade, String(tipo));
        res.status(201).json(registo_membro);
    }
    catch(error){
        res.status(404).json({ error: "Utilizador ou comunidade não encontrado"})
    }  
}