import { type Request, type Response } from 'express';
import * as denuncia_service from '../services/denuncia_service.js';

//Função que chama o serviço de ir buscar todas as denúncias
export const getDenunciasController = async (req: Request, res: Response) => {
    const denuncias = await denuncia_service.findAllDenuncias();
    res.json(denuncias);
};

//Função que chama o serviço de ir buscar denúncias pendentes
export const getDenunciasPendentesController = async (req: Request, res: Response) => {
    const denuncias = await denuncia_service.findDenunciasPendentes();
    res.json(denuncias);
};

//Função que chama o serviço para criar uma denúncia
export const createDenunciaController = async (req: Request, res: Response) => {
    try {
        const { denunciante_id, alvo_tipo, alvo_id, motivo } = req.body;
        const newDenuncia = await denuncia_service.createDenuncia(denunciante_id, alvo_tipo, alvo_id, motivo);
        res.status(201).json(newDenuncia);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para resolver uma denúncia
export const resolverDenunciaController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        const { acao, moderador_id } = req.body;
        const denuncia = await denuncia_service.resolverDenuncia(id, acao, moderador_id);
        res.status(200).json(denuncia);
    } catch(error){
        res.status(404).json({ error: "Denúncia não encontrada" });
    }
};

//Função que chama o serviço para eliminar uma denúncia
export const eliminarDenunciaController = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        await denuncia_service.deleteDenuncia(id);
        res.status(204).send();
    } catch(error){
        res.status(404).json({ error: "Denúncia não encontrada" });
    }
};