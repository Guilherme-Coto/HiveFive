import { type Request, type Response } from "express";
import * as like_service from "../services/like_service.js";
import * as membro_service from '../services/membro_service.js';
import * as publicacao_service from '../services/publicacao_service.js';

export const createLikeController = async (req: Request, res: Response) => {
  if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
   }
  const publicacao = await publicacao_service.findPublicacaoById(Number(req.params.publicacaoId));
  let eMembro = null;

  if (publicacao.comunidadeId) {
    eMembro = await membro_service.findMembroCom(req.user.id, Number(publicacao.comunidadeId));
  }
  if (!eMembro && publicacao.subcomunidadeId) {
    eMembro = await membro_service.findMembroSub(req.user.id, Number(publicacao.subcomunidadeId));
  }
  if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence à comunidade da publicação que deseja dar like."
        });
    }
  try {
    const utilizadorId = req.user.id;
    const publicacaoId = Number(req.params.publicacaoId);

    if (isNaN(publicacaoId)) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const result = await like_service.toggleLike(utilizadorId, publicacaoId);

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
  const publicacao = await publicacao_service.findPublicacaoById(Number(req.params.publicacaoId));
  let eMembro = null;

  if (publicacao.comunidadeId) {
    eMembro = await membro_service.findMembroCom(req.user.id, Number(publicacao.comunidadeId));
  }
  if (!eMembro && publicacao.subcomunidadeId) {
    eMembro = await membro_service.findMembroSub(req.user.id, Number(publicacao.subcomunidadeId));
  }
  if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence à comunidade da publicação que deseja ver os like."
        });
    }
  try {
    const publicacaoId = Number(req.params.publicacaoId);

    if (isNaN(publicacaoId)) {
      return res.status(400).json({ error: "ID inválido" });
    }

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
