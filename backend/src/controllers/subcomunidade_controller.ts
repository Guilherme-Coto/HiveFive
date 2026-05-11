import { type Request, type Response } from 'express';
import * as subcomunidade_service from '../services/subcomunidade_service.js';
import * as membro_service from '../services/membro_service.js';
import * as moderador_service from '../services/moderador_service.js';
import * as criador_service from '../services/criador_service.js';
import { subComunidadeCreateSchema, subComunidadeIdParamSchema, comunidadePaiIdParamSchema } from "../schemas/subcomunidade_schema.js";

// GET todas as subcomunidades
export const getSubComunidadesController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const subcomunidade = await subcomunidade_service.findAllSubComunidades();
    return res.json(subcomunidade);
};


// CREATE subcomunidade
export const createSubComunidadeController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const parsed = subComunidadeCreateSchema.safeParse(req.body);

    if (!parsed.success) {
    return res.status(400).json({
        error: "Dados inválidos",
        details: parsed.error.issues
    });
    }

    const { nome, descricao, regras, comunidadePaiId } = parsed.data;

    const eMembro = await membro_service.findMembroCom(req.user.id, comunidadePaiId);

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence a esta comunidade."
        });
    }

    try {
        const { nome, descricao, regras } = req.body;

        const newSubComunidade = await subcomunidade_service.createSubComunidade(
            nome,
            descricao,
            regras,
            comunidadePaiId
        );

        await criador_service.adicionarCriador(req.user.id, undefined, newSubComunidade.id);

        await membro_service.joinUtilizadorToComunidade(
            req.user.id,
            newSubComunidade.id,
            "subcomunidade"
        );

        return res.status(201).json(newSubComunidade);

    } catch (error) {
        const err = error as Error;
        console.log(err.message);
        return res.status(400).json({ error: "Invalid data" });
    }
};


// UPDATE subcomunidade
export const atualizarSubComunidadeController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const parsed = subComunidadeIdParamSchema.safeParse(req.params);

    if (!parsed.success) {
    return res.status(400).json({
        error: "ID inválido",
        details: parsed.error.issues
    });
    }

    const id = parsed.data.id;

    const moderadores = await moderador_service.listarModeradoresDaSubComunidade(id);

    const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

    if (!isModerator) {
        return res.status(403).json({
            error: "Acesso negado. Apenas pode atualizar se for moderador."
        });
    }

    try {
        const { nome, descricao, regras } = req.body;

        const updated = await subcomunidade_service.updateSubComunidade(
            id,
            nome,
            descricao,
            regras
        );

        return res.status(200).json(updated);

    } catch (error) {
        return res.status(400).json({ error: "Invalid data" });
    }
};


// DELETE subcomunidade
export const eliminarSubComunidadeController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const parsed = subComunidadeIdParamSchema.safeParse(req.params);

    if (!parsed.success) {
    return res.status(400).json({
        error: "ID inválido",
        details: parsed.error.issues
    });
    }

    const id = parsed.data.id;

    const moderadores = await moderador_service.listarModeradoresDaSubComunidade(id);

    const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

    if (!isModerator) {
        return res.status(403).json({
            error: "Acesso negado. Apenas pode remover a sub-comunidade se for moderador."
        });
    }

    try {
        const deleted = await subcomunidade_service.deleteSubComunidade(id);

        return res.status(200).json(deleted);

    } catch (error) {
        return res.status(404).json({ error: "Sub-Comunidade não encontrada" });
    }
};


// GET subcomunidades por comunidade
export const getSubComunidadesByComunidadesController = async (req: Request, res: Response) => {
    try {
        const parsed = comunidadePaiIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
        return res.status(400).json({
            error: "ID inválido",
            details: parsed.error.issues
        });
        }

        const id = parsed.data.id;

        const subcomunidades =
            await subcomunidade_service.findAllSubComunidadesByComunidade(id);

        return res.status(200).json(subcomunidades);

    } catch {
        return res.status(404).json({ error: "Comunidade pai não encontrada" });
    }
};


// GET moderadores subcomunidade
export const getModeradoresSubController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const parsed = subComunidadeIdParamSchema.safeParse(req.params);

    if (!parsed.success) {
    return res.status(400).json({
        error: "ID inválido",
        details: parsed.error.issues
    });
    }

    const id = parsed.data.id;

    const eMembro = await membro_service.findMembroSub(req.user.id, id);

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence a esta subcomunidade."
        });
    }

    try {
        const mods = await moderador_service.listarModeradoresDaSubComunidade(id);
        return res.json(mods);

    } catch {
        return res.status(400).json({ error: "Erro ao listar." });
    }
};


// GET membros subcomunidade
export const getMembrosFromSubComunidadeController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const parsed = subComunidadeIdParamSchema.safeParse(req.params);

        if (!parsed.success) {
        return res.status(400).json({
            error: "ID inválido",
            details: parsed.error.issues
        });
        }

        const id = parsed.data.id;

        const membros =
            await membro_service.listAllComunitidadesMembros(id, "subcomunidade");

        return res.status(200).json(membros);

    } catch {
        return res.status(404).json({ error: "SubComunidade não encontrada" });
    }
};