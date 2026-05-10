import { type Request, type Response } from 'express';
import * as denuncia_service from '../services/denuncia_service.js';
import { denunciaCreateSchema, denunciaUpdateSchema, denunciaIdSchema } from '../schemas/denuncia_schema.js';

// Função principal: GET /denuncia?alvo_tipo=publicacao&estado=aberto&denunciante_id=1
export const getAllDenunciasController = async (req: Request, res: Response) => {
    const { alvo_tipo, estado, denunciante_id } = req.query;
    
    // Caso tenha filtros, usa query params
    if (alvo_tipo || estado || denunciante_id) {
        const filtro: any = {};
        if (alvo_tipo) filtro["metadata.alvo_tipo"] = alvo_tipo;
        if (estado) filtro["metadata.estado"] = estado;
        if (denunciante_id) filtro.denunciante_id = parseInt(denunciante_id as string);
        
        const denuncias = await denuncia_service.findDenunciasComFiltro(filtro);
        return res.json(denuncias);
    }
    
    // Sem filtros, retorna todas
    const denuncias = await denuncia_service.findAllDenuncias();
    res.json(denuncias);
};

//Função que chama o serviço de ir buscar uma denúncia pelo ID (agora número)
export const getDenunciaByIdController = async (req: Request, res: Response) => {
    const result = denunciaIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const id = parseInt(result.data.id);
    const denuncia = await denuncia_service.findDenunciaById(id);
    if (!denuncia) return res.status(404).json({ error: "Denúncia não encontrada" });
    res.json(denuncia);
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
        const err = error as Error;
        if (err.message === "Já denunciou este conteúdo anteriormente") {
            return res.status(409).json({ error: err.message });
        }
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar uma denúncia
export const updateDenunciaController = async (req: Request, res: Response) => {
    const resultID = denunciaIdSchema.safeParse(req.params);
    if (!resultID.success) {
        return res.status(400).json({ errors: resultID.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const resultBody = denunciaUpdateSchema.safeParse(req.body);
    if (!resultBody.success) {
        return res.status(400).json({ errors: resultBody.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    try {
        const id = parseInt(resultID.data.id);
        const updated = await denuncia_service.updateDenuncia(id, resultBody.data);
        if (!updated) return res.status(404).json({ error: "Denúncia não encontrada" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar" });
    }
};

//Função que chama o serviço para eliminar uma denúncia
export const deleteDenunciaController = async (req: Request, res: Response) => {
    const result = denunciaIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    try {
        const id = parseInt(result.data.id);
        await denuncia_service.deleteDenuncia(id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Denúncia não encontrada" });
    }
};