import { type Request, type Response } from 'express';
import * as notificacao_service from '../services/notificacao_service.js';

//Função que chama o serviço de ir buscar todas as notificações de um utilizador
export const getNotificacoesController = async (req: Request, res: Response) => {
    const utilizador_id = parseInt(req.params.utilizador_id as string);
    const notificacoes = await notificacao_service.findNotificacoesByUser(utilizador_id);
    res.json(notificacoes);
};

//Função que chama o serviço para criar uma notificação
export const createNotificacaoController = async (req: Request, res: Response) => {
    try {
        const { utilizador_id, tipo, titulo, mensagem } = req.body;
        const newNotificacao = await notificacao_service.createNotificacao(utilizador_id, tipo, titulo, mensagem);
        res.status(201).json(newNotificacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para marcar notificação como lida
export const marcarLidaNotificacaoController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        const notificacao = await notificacao_service.marcarComoLida(id);
        res.status(200).json(notificacao);
    } catch(error){
        res.status(404).json({ error: "Notificação não encontrada" });
    }
};

//Função que chama o serviço para eliminar uma notificação
export const eliminarNotificacaoController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        await notificacao_service.deleteNotificacao(id);
        res.status(204).send();
    } catch(error){
        res.status(404).json({ error: "Notificação não encontrada" });
    }
};