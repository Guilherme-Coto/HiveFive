import { type Request, type Response } from 'express';
import * as publicacao_service from '../services/publicacao_service.js';
import * as membro_service from '../services/membro_service.js';
import { publicacaoCreateSchema, publicacaoUpdateSchema, idParamSchema } from '../schemas/publicacao_schema.js';

// GET /publicacao
export const getPublicacaoController = async (req: Request, res: Response) => {
    try {
        const publicacao = await publicacao_service.findAllPublicacoes();
        return res.status(200).json(publicacao);
    } catch {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

// GET /publicacao/:id
export const getPublicacaoByIdController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const paramsResult = idParamSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return res.status(400).json({
                error: "ID inválido.",
                details: paramsResult.error.issues
            });
        }

        const id = paramsResult.data.id;

        const publicacao = await publicacao_service.findPublicacaoById(id);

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

        if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence à comunidade da publicação."
            });
        }

        return res.status(200).json(publicacao);

    } catch {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

// POST /publicacao
// POST /publicacao
export const createPublicacaoController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Não autenticado."
            });
        }

        const body = {
            ...req.body,
            midia: req.file ? `/uploads/${req.file.filename}` : undefined
        };

        const parsed = publicacaoCreateSchema.safeParse(body);

        if (!parsed.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsed.error.issues
            });
        }

        const {
            mensagem,
            midia,
            tipo,
            comunidadeId,
            subComunidadeId
        } = parsed.data;

        const utilizadorId = req.user.id;

        let eMembro = null;

        if (comunidadeId != null) {
            eMembro = await membro_service.findMembroCom(req.user.id, comunidadeId);

            if (!eMembro) {
                return res.status(409).json({
                    error: "Não pertence à comunidade."
                });
            }
        }

        if (subComunidadeId != null) {
            eMembro = await membro_service.findMembroSub(req.user.id, subComunidadeId);

            if (!eMembro) {
                return res.status(409).json({
                    error: "Não pertence à subcomunidade."
                });
            }
        }

        const newPublicacao = await publicacao_service.createPublicacao({
            mensagem,
            midia,
            tipo,
            utilizadorId,
            comunidadeId,
            subComunidadeId
        });

        return res.status(201).json({
            message: "Publicação criada com sucesso.",
            data: newPublicacao
        });

    } catch (error) {
        console.error("ERRO AO CRIAR PUBLICAÇÃO:", error);

        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

// DELETE /publicacao/:id
export const eliminarPublicacaoController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const paramsResult = idParamSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return res.status(400).json({
                error: "ID inválido.",
                details: paramsResult.error.issues
            });
        }

        const id = paramsResult.data.id;

        const publicacao = await publicacao_service.findPublicacaoById(id);

        if (!publicacao) {
            return res.status(404).json({
                error: "Publicação não encontrada."
            });
        }

        if (req.user.id !== publicacao.utilizadorId) {
            return res.status(403).json({
                error: "Apenas pode eliminar as suas próprias publicações."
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

        if (!eMembro) {
            return res.status(403).json({
                error: "Não pertence à comunidade da publicação."
            });
        }

        const publicacao_eliminada =
            await publicacao_service.deletePublicacao(id);

        return res.status(200).json({
            message: "Publicação eliminada com sucesso.",
            data: publicacao_eliminada
        });

    } catch {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

// GET /publicacao/:id/comentarios
export const getComentariosByPublicacaoController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const paramsResult = idParamSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return res.status(400).json({
                error: "ID inválido.",
                details: paramsResult.error.issues
            });
        }

        const id = paramsResult.data.id;

        const publicacao = await publicacao_service.findPublicacaoById(id);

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

        if (!eMembro) {
            return res.status(403).json({
                error: "Sem permissão para ver comentários desta publicação."
            });
        }

        const comentarios = await publicacao_service.findComentariosByPublicacao(id);

        return res.status(200).json(comentarios);

    } catch {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

export const atualizarPublicacaoController = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: "Utilizador não autenticado." });
        }

        const paramsResult = idParamSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return res.status(400).json({
                error: "ID inválido.",
                details: paramsResult.error.issues
            });
        }

        const id = paramsResult.data.id;

        const publicacao = await publicacao_service.findPublicacaoById(id);

        if (!publicacao) {
            return res.status(404).json({ error: "Publicação não encontrada." });
        }

        if (req.user.id !== publicacao.utilizadorId) {
            return res.status(403).json({
                error: "Não pode atualizar esta publicação."
            });
        }

        const body = {
        ...req.body,
        midia: req.file
            ? `/uploads/${req.file.filename}`
            : req.body.midia
        };

        const bodyResult = publicacaoUpdateSchema.safeParse(body);


        if (!bodyResult.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: bodyResult.error.issues
            });
        }

        const updated = await publicacao_service.updatePublicacao(id, {
            mensagem: bodyResult.data.mensagem,
            midia: bodyResult.data.midia,
            tipo: bodyResult.data.tipo,
            utilizadorId: bodyResult.data.utilizadorId,
            comunidadeId: bodyResult.data.comunidadeId,
            subComunidadeId: bodyResult.data.subComunidadeId
        });

        return res.status(200).json({
            message: "Atualizada com sucesso.",
            data: updated
        });

    } catch {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

export const getPublicacaoComunidadeIdController = async (req: Request,res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Utilizador não autenticado."
      });
    }

    const result = idParamSchema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        errors: result.error.issues
      });
    }

    const comunidadeId = result.data.id;

    const publicacoes = await publicacao_service.findAllPublicacoesComunidadeId(comunidadeId);

    const publicacoesComEstado = publicacoes.map((p) => ({
    ...p,
    likedByMe: p.likes.some((like) => like.utilizadorId === req.user!.id),
    savedByMe: p.salvos.some((salvo) => salvo.utilizadorId === req.user!.id),
    }));

    return res.status(200).json(publicacoesComEstado);

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Erro ao procurar publicações da comunidade"
    });
  }
};

export const getPublicacaoSubComunidadeIdController = async (req: Request,res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Utilizador não autenticado.",
      });
    }

    const result = idParamSchema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        errors: result.error.issues,
      });
    }

    const subComunidadeId = result.data.id;

    const publicacoes = await publicacao_service.findAllPublicacoesSubComunidadeId(subComunidadeId);

    const publicacoesComEstado = publicacoes.map((p: any) => ({
    ...p,
    likedByMe: p.likes.some((like) => like.utilizadorId === req.user!.id),
    savedByMe: p.salvos.some((salvo) => salvo.utilizadorId === req.user!.id),
    }));

    return res.status(200).json(publicacoesComEstado);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Erro ao procurar publicações da subcomunidade",
    });
  }
};