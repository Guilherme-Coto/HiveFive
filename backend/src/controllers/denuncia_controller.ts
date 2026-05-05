import { type Request, type Response } from 'express';
import * as denuncia_service from '../services/denuncia_service.js';
import { denunciaCreateSchema, denunciaID } from '../schemas/denuncia_schema.js';

//Função que chama o serviço de ir buscar todas as denúncias
export const getAllDenunciasController = async (req: Request, res: Response) => {
    const denuncias = await denuncia_service.findAllDenuncias();
    res.json(denuncias);
};

//Função que chama o serviço de ir buscar uma denúncia pelo ID
export const getDenunciaByIdController = async (req: Request, res: Response) => {
    const result = denunciaID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const id = result.data.id;
    const denuncia = await denuncia_service.findDenunciaById(id);
    if (!denuncia) return res.status(404).json({ error: "Denúncia não encontrada" });
    res.json(denuncia);
};

//Função que chama o serviço de ir buscar denúncias por tipo de alvo
export const getDenunciasByTipoPublicacaoController = async (req: Request, res: Response) => {
    const denuncias = await denuncia_service.findDenunciasByTipoAlvo('publicacao');
    res.json(denuncias);
};

export const getDenunciasByTipoUtilizadorController = async (req: Request, res: Response) => {
    const denuncias = await denuncia_service.findDenunciasByTipoAlvo('utilizador');
    res.json(denuncias);
};

export const getDenunciasByTipoComunidadeController = async (req: Request, res: Response) => {
    const denuncias = await denuncia_service.findDenunciasByTipoAlvo('comunidade');
    res.json(denuncias);
};

export const getDenunciasByTipoComentarioController = async (req: Request, res: Response) => {
    const denuncias = await denuncia_service.findDenunciasByTipoAlvo('comentario');
    res.json(denuncias);
};

//Função que chama o serviço de ir buscar denúncias feitas por um utilizador
export const getDenunciasByDenuncianteController = async (req: Request, res: Response) => {
    const denunciante_id = parseInt(req.params.denunciante_id as string);
    if (isNaN(denunciante_id)) return res.status(400).json({ error: "ID do denunciante inválido" });
    
    const denuncias = await denuncia_service.findDenunciasByDenunciante(denunciante_id);
    res.json(denuncias);
};

//Função que chama o serviço para criar uma denúncia
export const createDenunciaController = async (req: Request, res: Response) => {
    const result = denunciaCreateSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }

    try {
        const { denunciante_id, alvo_tipo, alvo_id, motivo } = result.data;
        const newDenuncia = await denuncia_service.createDenuncia(denunciante_id, alvo_tipo, alvo_id, motivo);
        res.status(201).json(newDenuncia);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar uma denúncia
export const updateDenunciaController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const updates = req.body;
        const updated = await denuncia_service.updateDenuncia(id, updates);
        if (!updated) return res.status(404).json({ error: "Denúncia não encontrada" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar" });
    }
};

//Função que chama o serviço para eliminar uma denúncia
export const deleteDenunciaController = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        await denuncia_service.deleteDenuncia(id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Denúncia não encontrada" });
    }
};