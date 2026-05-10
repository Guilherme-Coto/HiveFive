import { type Request, type Response } from 'express';
import * as votacao_service from '../services/votacao_service.js';
import * as membro_service from '../services/membro_service.js';
import { votacaoCreateSchema, votarSchema, votacaoIdSchema } from '../schemas/votacao_schema.js';


// ============================================================
// FUNÇÕES GERAIS
// ============================================================
// GET /votacao?tipo=comunidade&estado=ativa
export const getAllVotacoesController = async (req: Request, res: Response) => {
    const { tipo, estado } = req.query;

    const filtro: Record<string, string> = {};

    if (typeof tipo === 'string') filtro["metadata.tipo"] = tipo;
    if (typeof estado === 'string') filtro["metadata.estado"] = estado;

    const votacoes =
        Object.keys(filtro).length === 0
            ? await votacao_service.findAllVotacoes()
            : await votacao_service.findVotacoesComFiltro(filtro);

    res.json(votacoes);
};

// GET /votacao/:id (agora número)
export const getVotacaoByIdController = async (req: Request, res: Response) => {
    const result = votacaoIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }
    
    const id = parseInt(result.data.id);
    const votacao = await votacao_service.findVotacaoById(id);
    if (!votacao) return res.status(404).json({ error: "Votação não encontrada" });
    res.json(votacao);
};

// PUT /votacao/:id
export const updateVotacaoController = async (req: Request, res: Response) => {
    const result = votacaoIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }

    try {
        const id = parseInt(result.data.id);
        const updates = req.body;
        
        const updated = await votacao_service.updateVotacao(id, updates);
        if (!updated) return res.status(404).json({ error: "Votação não encontrada" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar votação" });
    }
};

// DELETE /votacao/:id
export const deleteVotacaoController = async (req: Request, res: Response) => {
    const result = votacaoIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }

    try {
        const id = parseInt(result.data.id);
        await votacao_service.deleteVotacao(id);
        res.status(204).send();
    } catch (error) {
        res.status(404).json({ error: "Votação não encontrada" });
    }
};

// POST /votacao/:id (votar)
export const votarController = async (req: Request, res: Response) => {
    const resultID = votacaoIdSchema.safeParse(req.params);
    if (!resultID.success) {
        return res.status(400).json({
            errors: resultID.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }

    const resultBody = votarSchema.safeParse(req.body);
    if (!resultBody.success) {
        return res.status(400).json({
            errors: resultBody.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }

    try {
        const id = parseInt(resultID.data.id);
        const votacao = await votacao_service.votar(id, resultBody.data.utilizador_id, resultBody.data.voto);
        res.status(200).json(votacao);
    } catch (error) {
        const err = error as Error;
        return res.status(400).json({ error: err.message });
    }
};
// ============================================================
// CRIAR VOTAÇÃO
// ============================================================

// POST /votacao (cria qualquer tipo de votação)
export const createVotacaoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const result = votacaoCreateSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }

    const {
        tipo,
        criador_id,
        nome,
        descricao,
        data_fim,
        total_votos_necessarios
    } = result.data;

    try {
        let extras: Record<string, unknown> = {};

        // ---------------- COMUNIDADE ----------------
        if (tipo === 'comunidade') {
            extras.comunidade_proposta = result.data.comunidade_proposta;
        }

        // ---------------- MODERADOR ----------------
        else if (tipo === 'moderador') {
            const targetId = result.data.comunidade_id ?? result.data.subcomunidade_id;

            if (!targetId) {
                return res.status(400).json({ error: "Destino inválido" });
            }

            const isComunidade = !!result.data.comunidade_id;

            const eMembro = isComunidade
                ? await membro_service.findMembroCom(req.user.id, targetId)
                : await membro_service.findMembroSub(req.user.id, targetId);

            if (!eMembro) {
                return res.status(403).json({
                    error: "Não pertence ao local da votação."
                });
            }

            const candidato = Number(result.data.candidato_id);

            const candidatoEMembro = isComunidade
                ? await membro_service.findMembroCom(candidato, targetId)
                : await membro_service.findMembroSub(candidato, targetId);

            if (!candidatoEMembro) {
                return res.status(403).json({
                    error: "Candidato inválido."
                });
            }

            extras.comunidade_id = result.data.comunidade_id ?? null;
            extras.subcomunidade_id = result.data.subcomunidade_id ?? null;
            extras.candidato_id = candidato;
        }

        // ---------------- EVENTO ----------------
        else if (tipo === 'evento') {
            const subId = result.data.subcomunidade_id;

            if (!subId) {
                return res.status(400).json({ error: "Subcomunidade obrigatória" });
            }

            const eMembro = await membro_service.findMembroSub(req.user.id, subId);

            if (!eMembro) {
                return res.status(403).json({
                    error: "Não pertence à subcomunidade."
                });
            }
        } else if (tipo === 'subcomunidade') {
            extras.subcomunidade_id = result.data.subcomunidade_id;
            extras.subcomunidade_proposta = result.data.subcomunidade_proposta;
        } else {
            return res.status(400).json({ error: "Tipo inválido" });
        }

        const newVotacao = await votacao_service.createVotacao(
            criador_id,
            nome,
            descricao,
            data_fim,
            total_votos_necessarios,
            tipo,
            extras
        );

        return res.status(201).json(newVotacao);

    } catch (error) {
        console.error(error);
        return res.status(400).json({ error: "Invalid data" });
    }
};