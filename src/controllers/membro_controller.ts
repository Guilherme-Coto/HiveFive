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

//Função real que chama o serviço para juntar um utilizador a uma cul
export const joinUtilizadorToComunidadeRealController = async(req: Request, res: Response, tipo: String) => {
    try{
        const result = membroSchema.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const registo_membro = await membro_service.joinUtilizadorToComunidade(result.data.id_utilizador, result.data.id_comunidade, "subcomunidade");
        res.status(201).json(registo_membro);
    }
    catch(error){
        res.status(404).json({ error: "Utilizador ou sub-comunidade não encontrado"})
    }  
}