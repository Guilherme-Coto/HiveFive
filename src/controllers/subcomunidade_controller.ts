import { type Request, type Response } from 'express';
import * as subcomunidade_service from '../services/subcomunidade_service.js';
import * as membro_service from '../services/membro_service.js'
import { membroSchema } from '../schemas/membro_schema.js';

//Função que chama o serviço de ir buscar todas as sub-comunidades
export const getSubComunidadesController = async (req: Request, res: Response) => {
    const subcomunidade = await subcomunidade_service.findAllSubComunidades();
    res.json(subcomunidade); //retorna em formato json todas as sub-comunidades
};

//Função que chama o serviço para criar uma sub-comunidade
export const createSubComunidadeController = async (req: Request, res: Response) => {
    try {
        const { nome, descricao, regras, comunidadePaiId} = req.body;
        const newSubComunidade = await subcomunidade_service.createSubComunidade(nome, descricao, regras, comunidadePaiId);
        res.status(201).json(newSubComunidade);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar uma sub-comunidade
export const atualizarSubComunidadeController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const { nome, descricao, regras} = req.body;
        const comunidade_atualizada = await subcomunidade_service.updateSubComunidade(id, nome, descricao, regras)
        res.status(201).json(comunidade_atualizada)
    } catch(error){
        res.status(400).json({ error: "Invalid data" });
    }
}

//Função que chama o serviço para eliminar uma sub comunidade
export const eliminarSubComunidadeController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id);
        const subcomunidade_eliminada = await subcomunidade_service.deleteSubComunidade(id);

        res.status(204).json(subcomunidade_eliminada);
    } catch(error){
        res.status(404).json({ error: "Sub-Comunidade não encontrada" });
    }
}

//Função que chama o serviço de encontrar todas as subcomunidades de uma comunidade
export const getSubComunidadesByComunidadesController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id);
        const subcomunidades = await subcomunidade_service.findAllSubComunidadesByComunidade(id);
        res.status(200).json(subcomunidades);
    } catch(error){
        res.status(404).json({ error: "Comunidade pai não encontrada"})
    }
}

//Função que chama o serviço para juntar alguém a uma dada subcomunidade
export const joinUtilizadorToSubComunidadeController = async(req: Request, res: Response) => {
    try{
        const result = membroSchema.safeParse(req.body);
        
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const registo_membro = await membro_service.joinUtilizadorToComunidade(result.data.id_utilizador, result.data.id_comunidade, "subcomunidade");
        res.status(200).json(registo_membro);
    }
    catch(error){
        res.status(404).json({ error: "Utilizador ou sub-comunidade não encontrado"})
    }
}