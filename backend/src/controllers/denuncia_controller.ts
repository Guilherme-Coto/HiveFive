import { type Request, type Response } from 'express';
import * as denuncia_service from '../services/denuncia_service.js';
import * as comentario_service from '../services/comentario_service.js';
import * as publicacao_service from '../services/publicacao_service.js';
import * as membro_service from '../services/membro_service.js';
import * as moderador_service from '../services/moderador_service.js';
import { denunciaCreateSchema, denunciaUpdateSchema, denunciaIdSchema } from '../schemas/denuncia_schema.js';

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


//Função que chama o serviço de ir buscar uma denúncia pelo ID (agora número)
export const getDenunciaByIdController = async (req: Request, res: Response) => {
    const result = denunciaIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`)
        });
    }
    
    const id = parseInt(result.data.id);
    const denuncia = await denuncia_service.findDenunciaById(id);
    if (!denuncia) return res.status(404).json({ error: "Denúncia não encontrada" });
    res.json(denuncia);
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
        if (result.data.alvo_tipo === "publicacao"){
            const publicacao = await publicacao_service.findPublicacaoById(Number(result.data.alvo_id))
            let eMembro = null;

            if (publicacao.comunidadeId) {
                eMembro = await membro_service.findMembroCom(
                    req.user.id,
                    Number(publicacao.comunidadeId)
                );
            }
    
            if (!eMembro && publicacao.subComunidadeId) {
                eMembro = await membro_service.findMembroSub(
                    req.user.id,
                    Number(publicacao.subComunidadeId)
                );
            }
    
            if (!eMembro) {
                return res.status(403).json({
                    error: "Não pertence à comunidade da puclicação que quer denunciar."
                });
            }
        }
        if (result.data.alvo_tipo === "comentario"){
            const comentarioBD = await comentario_service.findComentarioById(Number(result.data.alvo_id));
            const publicacao = await publicacao_service.findPublicacaoById(comentarioBD.publicacaoId);
            
            if (!publicacao) {
                return res.status(404).json({
                    error: "Publicação não encontrada."
                });
            }
    
            let eMembro = null;
    
            if (publicacao.comunidadeId) {
                eMembro = await membro_service.findMembroCom(
                    req.user.id,
                    Number(publicacao.comunidadeId)
                );
            }
    
            if (!eMembro && publicacao.subComunidadeId) {
                eMembro = await membro_service.findMembroSub(
                    req.user.id,
                    Number(publicacao.subComunidadeId)
                );
            }
    
            if ((publicacao.comunidadeId || publicacao.subComunidadeId) && !eMembro) {
                return res.status(403).json({
                    error: "Não pertence à comunidade do comentario que quer denunciar."
                });
            }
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

    const resultID = denunciaIdSchema.safeParse(req.params);
    if (!resultID.success) {
        return res.status(400).json({ errors: resultID.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const resultBody = denunciaUpdateSchema.safeParse(req.body);

    if (!resultID.success) {
        return res.status(400).json({
            errors: resultID.error.issues.map((issue) => `${issue.path}: ${issue.message}`)
        });
    }


    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const denuncia = await denuncia_service.findDenunciaById(Number(resultID.data.id))


    if (denuncia.metadata.alvo_tipo === "publicacao" ){
        const publicacao = await publicacao_service.findPublicacaoById(Number(denuncia.metadata.alvo_id))
        if (publicacao.comunidadeId) {
            const moderadores = await moderador_service.listarModeradoresDaComunidade(publicacao.comunidadeId);
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode atualizar a denunica se for um moderador da comunidade onde a mesma foi feita"
                });
            }
        }
    
        if (publicacao.subComunidadeId) {
            const moderadores = await moderador_service.listarModeradoresDaComunidade(publicacao.subComunidadeId);
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode atualizar a denunica se for um moderador da subcomunidade onde a mesma foi feita"
                });
            }
        }
    }

    if (denuncia.metadata.alvo_tipo === "comentario" ){
        const comentarioBD = await comentario_service.findComentarioById(Number(denuncia.metadata.alvo_id));
        const publicacao = await publicacao_service.findPublicacaoById(comentarioBD.publicacaoId);
        if (publicacao.comunidadeId) {
            const moderadores = await moderador_service.listarModeradoresDaComunidade(publicacao.comunidadeId);
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode atualizar a denunica se for um moderador da comunidade onde a mesma foi feita"
                });
            }
        }
    
        if (publicacao.subComunidadeId) {
            const moderadores = await moderador_service.listarModeradoresDaComunidade(publicacao.subComunidadeId);
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode atualizar a denunica se for um moderador da subcomunidade onde a mesma foi feita"
                });
            }
        }
    }

    if (denuncia.metadata.alvo_tipo === "comunidade"){
        const moderadores = await moderador_service.listarModeradoresDaComunidade(Number(denuncia.metadata.alvo_id));
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode atualizar a denunica se for um moderador da comunidade onde a mesma foi feita"
                });
            }
    }


    try {
        const id = parseInt(resultID.data.id);
        const updated = await denuncia_service.updateDenuncia(id, resultBody.data);
        if (!updated) return res.status(404).json({ error: "Denúncia não encontrada" });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: "Erro ao atualizar denúncia." });
    }
};

// DELETE /denuncia/:id
export const deleteDenunciaController = async (req: Request, res: Response) => {
    const result = denunciaIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`) });
    }
    
    const denuncia = await denuncia_service.findDenunciaById(Number(result.data.id))


    if (denuncia.metadata.alvo_tipo === "publicacao" ){
        const publicacao = await publicacao_service.findPublicacaoById(Number(denuncia.metadata.alvo_id))
        if (publicacao.comunidadeId) {
            const moderadores = await moderador_service.listarModeradoresDaComunidade(publicacao.comunidadeId);
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode eliminar a denunica se for um moderador da comunidade onde a mesma foi feita"
                });
            }
        }
    
        if (publicacao.subComunidadeId) {
            const moderadores = await moderador_service.listarModeradoresDaComunidade(publicacao.subComunidadeId);
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode eliminar a denunica se for um moderador da subcomunidade onde a mesma foi feita"
                });
            }
        }
    }

    if (denuncia.metadata.alvo_tipo === "comentario" ){
        const comentarioBD = await comentario_service.findComentarioById(Number(denuncia.metadata.alvo_id));
        const publicacao = await publicacao_service.findPublicacaoById(comentarioBD.publicacaoId);
        if (publicacao.comunidadeId) {
            const moderadores = await moderador_service.listarModeradoresDaComunidade(publicacao.comunidadeId);
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode eliminar a denunica se for um moderador da comunidade onde a mesma foi feita"
                });
            }
        }
    
        if (publicacao.subComunidadeId) {
            const moderadores = await moderador_service.listarModeradoresDaComunidade(publicacao.subComunidadeId);
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode eliminar a denunica se for um moderador da subcomunidade onde a mesma foi feita"
                });
            }
        }
    }

    if (denuncia.metadata.alvo_tipo === "comunidade"){
        const moderadores = await moderador_service.listarModeradoresDaComunidade(Number(denuncia.metadata.alvo_id));
            const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

            if (!isModerator) {
                return res.status(403).json({
                    error: "Acesso negado. Apenas pode eliminar a denunica se for um moderador da comunidade onde a mesma foi feita"
                });
            }
    }

    try {
        const id = parseInt(result.data.id);
        await denuncia_service.deleteDenuncia(id);
        res.status(204).send();
    } catch (error) {
        return res.status(404).json({ error: "Denúncia não encontrada" });
    }
};