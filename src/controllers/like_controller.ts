import { type Request, type Response } from "express";
import * as like_service from "../services/like_service.js";

export const createLikeController = async (req: Request, res: Response) => {
  try {
    const utilizadorId = 1;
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

export const deleteLikeController = async (req: Request, res: Response) => {
  try {
    const utilizadorId = 1;
    const publicacaoId = Number(req.params.publicacaoId);

    if (isNaN(publicacaoId)) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const result = await like_service.deleteLike(utilizadorId, publicacaoId);

    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao remover like" });
  }
};