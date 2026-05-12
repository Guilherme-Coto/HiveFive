import { type Request, type Response } from 'express';
import * as evento_service from '../services/evento_service.js';

import { eventoCreateSchema, eventoID, eventoUpdateSchema } from '../schemas/evento_schema.js';
import * as membro_service from '../services/membro_service.js';

//Função que chama o serviço de ir buscar todas os eventos
export const getEventoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const evento = await evento_service.findAllEventos();
    res.json(evento); //retorna em formato json todas os eventos
};

//Função que chama o serviço para criar um evento
export const createEventoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const eMembro = await membro_service.findMembroSub(req.user.id, req.body.comunidadeId)
    if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence a esta comunidade."
            });
        }
    try {
        const result = eventoCreateSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        const dataConvertida = new Date(result.data.data_inicio);
        const newEvento = await evento_service.createEvento(result.data.nome, result.data.duracao, result.data.comunidadeId, dataConvertida);
        res.status(201).json(newEvento);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar um evento
export const atualizarEventoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const eMembro = await membro_service.findMembroSub(req.user.id, req.body.comunidadeId)
    if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence a esta comunidade."
            });
        }
    try{
        const resultID = eventoID.safeParse(req.params);
        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        const result= eventoUpdateSchema.safeParse(req.body);
  
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        const dataConvertida = new Date(result.data.data_inicio);

        const evento_atualizado = await evento_service.updateEvento(resultID.data.id, result.data.nome, result.data.duracao, dataConvertida)
        
        //Caso o evento não tenha sido atualizado
        if (!evento_atualizado) {
            return res.status(404).json({ error: "Evento não encontrado" });
        }

        res.status(200).json(evento_atualizado)
    } catch(error){
        res.status(400).json({ error: "Invalid data" });
    }
}


//Função que chama o serviço para eliminar um evento
export const eliminarEventoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try{
        const result = eventoID.safeParse(req.params);
        
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        const evento = await evento_service.findEvento(result.data.id)
        const eMembro = await membro_service.findMembroSub(req.user.id, evento.comunidadeId)
        if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence a esta comunidade."
            });
        }
        
        const evento_eliminado = await evento_service.deleteEvento(result.data.id)

        res.status(200).json(evento_eliminado)
    } catch(error){
        res.status(404).json({ error: "Evento não encontrado" });
    }
}