import { type Request, type Response } from "express";
import * as like_service from "../services/like_service.js";
import * as membro_service from '../services/membro_service.js';
import * as publicacao_service from '../services/publicacao_service.js';
import { likeParamSchema } from '../schemas/like_schema.js';
export const createLikeController = async (req: Request,res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Utilizador não autenticado."
      });
    }

    const paramsResult =
      likeParamSchema.safeParse(req.params);

    if (!paramsResult.success) {
      return res.status(400).json({
        error: "Parâmetros inválidos.",
        details: paramsResult.error.issues
      });
    }

    const publicacaoId = paramsResult.data.publicacaoId;

    const publicacao =
      await publicacao_service.findPublicacaoById(publicacaoId);

    if (!publicacao) {
      return res.status(404).json({
        error: "Publicação não encontrada."
      });
    }

    let eMembro = null;

    if (publicacao.comunidadeId) {
      eMembro = await membro_service.findMembroCom(
        req.user.id,
        publicacao.comunidadeId
      );
    }

    if (!eMembro && publicacao.subComunidadeId) {
      eMembro = await membro_service.findMembroSub(
        req.user.id,
        publicacao.subComunidadeId
      );
    }

    if (!eMembro) {
      return res.status(403).json({
        error: "Não pertence à comunidade da publicação."
      });
    }

    const result = await like_service.toggleLike(
      req.user.id,
      publicacaoId
    );

    return res.status(200).json(result);

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Erro interno do servidor."
    });
  }
};

export const getLikeController = async (req: Request,res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: "Utilizador não autenticado."
      });
    }

    const paramsResult =
      likeParamSchema.safeParse(req.params);

    if (!paramsResult.success) {
      return res.status(400).json({
        error: "Parâmetros inválidos.",
        details: paramsResult.error.issues
      });
    }

    const publicacaoId = paramsResult.data.publicacaoId;

    const publicacao =
      await publicacao_service.findPublicacaoById(publicacaoId);

    if (!publicacao) {
      return res.status(404).json({
        error: "Publicação não encontrada."
      });
    }

    let eMembro = null;

    if (publicacao.comunidadeId) {
      eMembro = await membro_service.findMembroCom(
        req.user.id,
        publicacao.comunidadeId
      );
    }

    if (!eMembro && publicacao.subComunidadeId) {
      eMembro = await membro_service.findMembroSub(
        req.user.id,
        publicacao.subComunidadeId
      );
    }

    if (!eMembro) {
      return res.status(403).json({
        error: "Não pertence à comunidade da publicação."
      });
    }

    const likes =
      await like_service.getLikesByPublicacao(publicacaoId);

    return res.status(200).json({
      total: likes.length,
      likes,
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Erro interno do servidor."
    });
  }
};
