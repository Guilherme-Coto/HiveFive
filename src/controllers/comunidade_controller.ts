import { type Request, type Response } from 'express';
import * as comunidade_service from '../services/comunidade_service.js';

//Função que chama o serviço de ir buscar todas as comunidades
export const getComunidades = async (req: Request, res: Response) => {
    const comunidade = await comunidade_service.findAllComunidades();
    res.json(comunidade); //retorna em formato json todas as comunidades
};

//Função que chama o serviço para criar uma comunidade
export const createComunidade = async (req: Request, res: Response) => {
    try {
        const { nome, descricao, regras} = req.body;
        const newComunidade = await comunidade_service.createComunidade(nome, descricao, regras);
        res.status(201).json(newComunidade);
    } catch (error) {
        console.error("Erro ao criar comunidade:", error);
        res.status(400).json({ error: "Invalid data" });
    }
};
