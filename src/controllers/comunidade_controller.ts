import { type Request, type Response } from 'express';
import * as comunidade_service from '../services/comunidade_service.js';

//Função que chama o serviço de ir buscar todas as comunidades
export const getComunidades = async (req: Request, res: Response) => {
    const comunidade = await comunidade_service.findAllComunidades();
    res.json(comunidade); //retorna em formato json todas as comunidades
};
