import { type Request, type Response } from 'express';
import * as evento_service from '../services/evento_service.js';

import { chatSchema, eventoCreateSchema, eventoID, eventoUpdateSchema } from '../schemas/evento_schema.js';
import * as membro_service from '../services/membro_service.js';
import * as chat_service from '../services/chat_service.js';

//Função que chama o serviço de ir buscar todas os eventos
export const getEventoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const evento = await evento_service.findAllEventos();
    res.json(evento); //retorna em formato json todas os eventos
};

export const getEventoByIdController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try{
        const resultID = eventoID.safeParse(req.params);
        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const evento = await evento_service.findEvento(resultID.data.id);
        res.status(201).json(evento)
    }
    catch(error){
        res.status(404).json({error: "Evento não encontrado"})
    }
}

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
        const resultID = eventoID.safeParse(req.params);
        
        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        const evento = await evento_service.findEvento(resultID.data.id)
        const eMembro = await membro_service.findMembroSub(req.user.id, evento.comunidadeId)
        if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence a esta comunidade."
            });
        }
        
        const evento_eliminado = await evento_service.deleteEvento(resultID.data.id)

        res.status(200).json(evento_eliminado)
    } catch(error){
        res.status(404).json({ error: "Evento não encontrado" });
    }
}

//Função que chama o serviço para adicionar uma mensagem ao chat
export const createMessageInChatEventoController = async(req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try{
        const resultID = eventoID.safeParse(req.params);
        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        
        const result = chatSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }


        const evento = await evento_service.findEvento(resultID.data.id)
        const eMembro = await membro_service.findMembroSub(req.user.id, evento.comunidadeId)
        if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence a esta comunidade."
            });
        }
        
        await chat_service.createMessageInChat(resultID.data.id, result.data.utilizador_id, result.data.nome, result.data.mensagem);
        res.status(200)
    } catch(error){
        res.status(404).json({ error: "Evento não encontrado" });
    }
}

//Função que chama o serviço de ir retornar o chat dum evento
export const getMessageInChatEventoController = async(req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }   

    try{
        const resultID = eventoID.safeParse(req.params);
        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        
        await evento_service.findEvento(resultID.data.id); //isto vai fazer com que atualize o estado
        const chat = await chat_service.getMessagesInChat(resultID.data.id);
        res.status(201).json(chat)
    }
    catch(error){
        res.status(404).json({error: "Evento não encontrado"})
    }
}