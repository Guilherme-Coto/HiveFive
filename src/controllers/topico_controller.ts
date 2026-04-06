import { type Request, type Response } from 'express';
import * as topico_service from '../services/topico_service.js';

//Função que chama o serviço de ir buscar todas os tópicos
export const getTopicoController = async (req: Request, res: Response) => {
    const topico = await topico_service.findAllTopicos();
    res.json(topico); //retorna em formato json todas as comunidades
};

//Função que chama o serviço para criar um tópico
export const createTopicoController = async (req: Request, res: Response) => {
    try {
        const { nome, descricao } = req.body;
        const newTopico = await topico_service.createTopico(nome, descricao);
        res.status(201).json(newTopico);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar um tópico
export const atualizarTopicoController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const { nome, descricao } = req.body;
        const topico_atualizado = await topico_service.updateTopico(id, nome, descricao)
        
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
    try{
        const id = Number(req.params.id)
        const topico_eliminado = await topico_service.deleteTopico(id)

        res.status(200).json(topico_eliminado)
    } catch(error){
        res.status(404).json({ error: "Tópico não encontrado" });
    }
}