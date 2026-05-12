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

// GET /votacao/:id
export const getVotacaoByIdController = async (req: Request, res: Response) => {
    const result = votacaoIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(i => `${i.path}: ${i.message}`)
        });
    }
    if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }
    
    
    const id = parseInt(result.data.id);
    const votacao = await votacao_service.findVotacaoById(id);
    if (!votacao) return res.status(404).json({ error: "Votação não encontrada" });
    console.log(votacao)
    console.log(votacao.metadata.comunidade_pai_id)
    if (votacao.metadata.tipo == "moderador"){

        let eMembro = null;
        
        if (votacao.metadata.comunidade_id) {
            eMembro = await membro_service.findMembroCom(
                req.user.id,
                Number(votacao.metadata.comunidade_id)
            );
        }

        if (!eMembro && votacao.metadata.subcomunidade_id) {
            eMembro = await membro_service.findMembroSub(
                req.user.id,
                Number(votacao.metadata.subcomunidade_id)
            );
        }

        if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence à comunidade da votação."
            });
        }
        
    }
    if (votacao.metadata.tipo == "evento"){

        let eMembro = null;
        

        if (!eMembro && votacao.metadata.subcomunidade_id) {
            eMembro = await membro_service.findMembroSub(
                req.user.id,
                Number(votacao.metadata.subcomunidade_id)
            );
        }

        if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence à subcomunidade da votação."
            });
        }
        
    }

    if (votacao.metadata.tipo == "subcomunidade"){

        let eMembro = null;
        console.log(votacao)
        console.log(votacao.metadata.comunidade_pai_id)
        

        if (votacao.metadata.comunidade_pai_id) {
            eMembro = await membro_service.findMembroCom(
                req.user.id,
                Number(votacao.metadata.comunidade_pai_id)
            );
        }

        if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence à comunidade da votação."
            });
        }
        
    }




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
        
        // Se tiver utilizador_id e voto, é uma operação de votar
        if (updates.utilizador_id && updates.voto) {

            const votacao = await votacao_service.findVotacaoById(id)
            if (req.user.id !== updates.utilizador_id){
                 return res.status(403).json({
                error: "Não podes votar neste utilizador."
            });
            }

            if (!votacao) return res.status(404).json({ error: "Votação não encontrada" });

            if (votacao.metadata.tipo === "moderador"){

                let eMembro = null;
                
                if (votacao.metadata.comunidade_id) {
                    eMembro = await membro_service.findMembroCom(
                        req.user.id,
                        Number(votacao.metadata.comunidade_id)
                    );
                }

                if (!eMembro && votacao.metadata.subcomunidade_id) {
                    eMembro = await membro_service.findMembroSub(
                        req.user.id,
                        Number(votacao.metadata.subcomunidade_id)
                    );
                }

                if (!eMembro) {
                    return res.status(403).json({
                        error: "Acesso negado. Não pertence à onde quer votar."
                    });
                }
                
            }
            if (votacao.metadata.tipo === "evento"){

                let eMembro = null;
                

                if (!eMembro && votacao.metadata.subcomunidade_id) {
                    eMembro = await membro_service.findMembroSub(
                        req.user.id,
                        Number(votacao.metadata.subcomunidade_id)
                    );
                }

                if (!eMembro) {
                    return res.status(403).json({
                        error: "Acesso negado. Não pertence à subcomunidade onde quer vota."
                    });
                }
                
            }

            if (votacao.metadata.tipo === "subcomunidade"){

                let eMembro = null;
                

                if (votacao.metadata.comunidade_pai_id) {
                    eMembro = await membro_service.findMembroCom(
                        req.user.id,
                        Number(votacao.metadata.comunidade_pai_id)
                    );
                }

                if (!eMembro) {
                    return res.status(403).json({
                        error: "Acesso negado. Não pertence à comunidade onde quer votar."
                    });
                }
                
            }

            
            const voto = await votacao_service.votar(id, updates.utilizador_id, updates.voto);
            return res.json(voto);
        }
        
        // Caso contrário, é atualização normal
        const votacaoo = await votacao_service.findVotacaoById(id)
            if (req.user.id !== votacaoo.criador_id){
                 return res.status(403).json({
                error: "Não pode atulizar votações neste utilizador."
            });
            }

        const updated = await votacao_service.updateVotacao(id, updates);
        if (!updated) return res.status(404).json({ error: "Votação não encontrada" });
        res.json(updated);
    } catch (error) {
        const err = error as Error;
        res.status(400).json({ error: err.message });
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
     const votacao = await votacao_service.findVotacaoById(Number(result.data.id))
    if (req.user.id !== votacao.criador_id){
            return res.status(403).json({
        error: "Não pode atulizar votações neste utilizador."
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

// ============================================================
// CRIAR VOTAÇÃO
// ============================================================

// POST /votacao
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

            extras.subcomunidade_id = result.data.subcomunidade_id;
            extras.evento_proposto = result.data.evento_proposto;
        }

        // ---------------- SUBCOMUNIDADE ----------------
        else if (tipo === 'subcomunidade') {
            const comId = result.data.comunidade_pai_id;
            const eMembro = await membro_service.findMembroCom(req.user.id, comId);

            if (!eMembro) {
                return res.status(403).json({
                    error: "Não pertence à comunidade."
                });
            }
            extras.subcomunidade_id = result.data.subcomunidade_id;
            extras.subcomunidade_proposta = result.data.subcomunidade_proposta;
            extras.comunidade_pai_id = result.data.comunidade_pai_id; 
        }
        
        else {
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