import { type Request, type Response } from 'express';
import * as denuncia_service from '../services/denuncia_service.js';
import { denunciaCreateSchema, denunciaUpdateSchema, denunciaID } from '../schemas/denuncia_schema.js';

// Função principal: GET /denuncia?alvo_tipo=publicacao&estado=aberto&denunciante_id=1
export const getAllDenunciasController = async (req: Request, res: Response) => {
    const { alvo_tipo, estado, denunciante_id } = req.query;
    
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    // Caso tenha filtros, usa query params
    if (alvo_tipo || estado || denunciante_id) {
        const filtro: any = {};

        if (alvo_tipo) filtro["metadata.alvo_tipo"] = alvo_tipo;
        if (estado) filtro["metadata.estado"] = estado;
        if (denunciante_id) {
            const id = Number(denunciante_id);
            if (isNaN(id)) {
                return res.status(400).json({ error: "denunciante_id inválido" });
            }
            filtro.denunciante_id = id;
        }

        const denuncias = await denuncia_service.findDenunciasComFiltro(filtro);
        return res.status(200).json(denuncias);
    }

    const denuncias = await denuncia_service.findAllDenuncias();
    res.status(200).json(denuncias);
};

// GET /denuncia/:id
export const getDenunciaByIdController = async (req: Request, res: Response) => {
    const result = denunciaID.safeParse(req.params);

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`)
        });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const denuncia = await denuncia_service.findDenunciaById(result.data.id);

    if (!denuncia) {
        return res.status(404).json({ error: "Denúncia não encontrada" });
    }

    res.status(200).json(denuncia);
};

// POST /denuncia
export const createDenunciaController = async (req: Request, res: Response) => {
    const result = denunciaCreateSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`)
        });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const { denunciante_id, alvo_tipo, alvo_id, motivo } = result.data;

        if (req.user.id !== denunciante_id) {
            return res.status(403).json({
                error: "Não pode criar denúncias como outro utilizador."
            });
        }

        const newDenuncia = await denuncia_service.createDenuncia(
            denunciante_id,
            alvo_tipo,
            alvo_id,
            motivo
        );

        return res.status(201).json(newDenuncia);

    } catch (error) {
        const err = error as Error;

        if (err.message === "Já denunciou este conteúdo anteriormente") {
            return res.status(409).json({ error: err.message });
        }

        return res.status(400).json({ error: "Erro ao criar denúncia." });
    }
};

// PUT /denuncia/:id
export const updateDenunciaController = async (req: Request, res: Response) => {
    const resultID = denunciaID.safeParse(req.params);
    const resultBody = denunciaUpdateSchema.safeParse(req.body);

    if (!resultID.success) {
        return res.status(400).json({
            errors: resultID.error.issues.map((issue) => `${issue.path}: ${issue.message}`)
        });
    }

    if (!resultBody.success) {
        return res.status(400).json({
            errors: resultBody.error.issues.map((issue) => `${issue.path}: ${issue.message}`)
        });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const updated = await denuncia_service.updateDenuncia(
            resultID.data.id,
            resultBody.data
        );

        if (!updated) {
            return res.status(404).json({ error: "Denúncia não encontrada" });
        }

        res.status(200).json(updated);

    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar denúncia." });
    }
};

// DELETE /denuncia/:id
export const deleteDenunciaController = async (req: Request, res: Response) => {
    const result = denunciaID.safeParse(req.params);

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`)
        });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const denuncia = await denuncia_service.findDenunciaById(result.data.id);

        if (!denuncia) {
            return res.status(404).json({ error: "Denúncia não encontrada" });
        }

        await denuncia_service.deleteDenuncia(result.data.id);

        return res.status(204).send();

    } catch (error) {
        return res.status(404).json({ error: "Denúncia não encontrada" });
    }
};