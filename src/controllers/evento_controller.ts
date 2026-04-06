import { type Request, type Response } from 'express';
import * as evento_service from '../services/evento_service.js';

//Função que chama o serviço de ir buscar todas os eventos
export const getEventoController = async (req: Request, res: Response) => {
    const evento = await evento_service.findAllEventos();
    res.json(evento); //retorna em formato json todas os eventos
};

//Função que chama o serviço para criar um evento
export const createEventoController = async (req: Request, res: Response) => {
    try {
        const { nome, duracao, comunidadeId, data_inicio } = req.body;
        const dataConvertida = new Date(data_inicio);
        const newEvento = await evento_service.createEvento(nome, duracao, comunidadeId, dataConvertida);
        res.status(201).json(newEvento);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar um evento
export const atualizarEventoController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const { nome, duracao, comunidadeId, data_inicio } = req.body;
        const dataConvertida = new Date(data_inicio);

        const evento_atualizado = await evento_service.updateEvento(id, nome, duracao, comunidadeId, dataConvertida)
        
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
    try{
        const id = Number(req.params.id)
        const evento_eliminado = await evento_service.deleteEvento(id)

        res.status(200).json(evento_eliminado)
    } catch(error){
        res.status(404).json({ error: "Evento não encontrado" });
    }
}