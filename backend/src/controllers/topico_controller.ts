import { type Request, type Response } from 'express';
import * as topico_service from '../services/topico_service.js';
import {
    topicoCreateSchema,
    topicoID
} from '../schemas/topico_schema.js';


// GET todos tópicos
export const getTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const topico = await topico_service.findAllTopicos();
    return res.json(topico);
};

export const getTopicoByIdController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    try {
        const resultID = topicoID.safeParse(req.params);

        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                    (issue) => `${issue.path}: ${issue.message}`
                ),
            });
        }
        const topico = await topico_service.findTopicoById(resultID.data.id);
        return res.json(topico);
    } catch (error) {
        return res.status(400).json({ error: "Invalid data" });
    }
};


// CREATE tópico
export const createTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const result = topicoCreateSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                    (issue) => `${issue.path}: ${issue.message}`
                ),
            });
        }

        const newTopico = await topico_service.createTopico(
            result.data.nome,
            result.data.descricao
        );

        return res.status(201).json(newTopico);

    } catch (error) {
        return res.status(400).json({ error: "Invalid data" });
    }
};


// UPDATE tópico
export const atualizarTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const resultID = topicoID.safeParse(req.params);

        if (!resultID.success) {
            return res.status(400).json({
                errors: resultID.error.issues.map(
                    (issue) => `${issue.path}: ${issue.message}`
                ),
            });
        }

        const result = topicoCreateSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                    (issue) => `${issue.path}: ${issue.message}`
                ),
            });
        }

        const updated = await topico_service.updateTopico(
            resultID.data.id,
            result.data.nome,
            result.data.descricao
        );

        if (!updated) {
            return res.status(404).json({ error: "Tópico não encontrado" });
        }

        return res.status(200).json(updated);

    } catch (error) {
        return res.status(400).json({ error: "Invalid data" });
    }
};


// DELETE tópico
export const eliminarTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const result = topicoID.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                    (issue) => `${issue.path}: ${issue.message}`
                ),
            });
        }

        const deleted = await topico_service.deleteTopico(result.data.id);

        return res.status(200).json(deleted);

    } catch (error) {
        return res.status(404).json({ error: "Tópico não encontrado" });
    }
};


// GET comunidades por tópico
export const getComunidadesByTopicoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const result = topicoID.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                    (issue) => `${issue.path}: ${issue.message}`
                ),
            });
        }

        const comunidades =
            await topico_service.findComunidadeByTopico(result.data.id);

        return res.status(200).json(comunidades);

    } catch {
        return res.status(404).json({ error: "Tópico não encontrado" });
    }
};