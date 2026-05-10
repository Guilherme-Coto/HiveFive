import { type Request, type Response } from "express";
import * as like_service from "../services/like_service.js";
import * as membro_service from '../services/membro_service.js';
import * as publicacao_service from '../services/publicacao_service.js';

export const createLikeController = async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: "Utilizador não autenticado." });
  }

  const publicacaoId = Number(req.params.publicacaoId);

  if (isNaN(publicacaoId)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const publicacao =
    await publicacao_service.findPublicacaoById(publicacaoId);

  if (!publicacao) {
    return res.status(404).json({ error: "Publicação não encontrada." });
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

  try {
    const result = await like_service.toggleLike(
      req.user.id,
      publicacaoId
    );

    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao processar like" });
  }
};

export const getLikeController = async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: "Utilizador não autenticado." });
  }

  const publicacaoId = Number(req.params.publicacaoId);

  if (isNaN(publicacaoId)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const publicacao =
    await publicacao_service.findPublicacaoById(publicacaoId);

  if (!publicacao) {
    return res.status(404).json({ error: "Publicação não encontrada." });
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

  try {
    const likes = await like_service.getLikesByPublicacao(publicacaoId);

    return res.json({
      total: likes.length,
      likes,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao buscar likes" });
  }
};
