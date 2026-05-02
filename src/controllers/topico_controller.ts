import { type Request, type Response } from 'express';
import * as topico_service from '../services/topico_service.js';
import { topicoCreateSchema,topicoID, comunidadeID } from '../schemas/topico_schema.js';


//Função que chama o serviço de ir buscar todas os tópicos
export const getTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const topico = await topico_service.findAllTopicos();
    res.json(topico); //retorna em formato json todas os tópicos
};

//Função que chama o serviço para criar um tópico
export const createTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    try {
        const result = topicoCreateSchema.safeParse(req.body);
        
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        
        const newTopico = await topico_service.createTopico(result.data.nome, result.data.descricao);
        res.status(201).json(newTopico);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar um tópico
export const atualizarTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    try{
        const resultID = topicoID.safeParse(req.params);

        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const result = topicoCreateSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const topico_atualizado = await topico_service.updateTopico(resultID.data.id, result.data.nome, result.data.descricao);
        
        //Caso o tópico não tenha sido atualizado
        if (!topico_atualizado) {
            return res.status(404).json({ error: "Tópico não encontrado" });
        }

        res.status(200).json(topico_atualizado)
    } catch(error){
        res.status(400).json({ error: "Invalid data" });
    }
}

//Função que chama o serviço para eliminar um tópico
export const eliminarTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    try{
        const result = topicoID.safeParse(req.params);
        
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        
        const topico_eliminado = await topico_service.deleteTopico(result.data.id);

        res.status(200).json(topico_eliminado)
    } catch(error){
        res.status(404).json({ error: "Tópico não encontrado" });
    }
}

//Função que chama o serviço para encontrar comunidades pelo tópico
export const getComunidadesByTopicoController = async(req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    try{
        const result = comunidadeID.safeParse(req.params);
        
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const comunidades = await topico_service.findComunidadeByTopico(result.data.id)

        res.status(200).json(comunidades)
    }
    catch(error){
        res.status(404).json({ error: "Tópico não encontrado"})
    }
}