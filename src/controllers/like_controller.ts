import { type Request, type Response } from 'express';
import { toggleLike } from "../services/like_service.js";

export const likePublicacao = async (req: Request, res: Response) => {
  try {
    const utilizadorId = req.user.id;
    const publicacaoId = Number(req.params.publicacaoId);

    if (isNaN(publicacaoId)) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const result = await toggleLike(utilizadorId, publicacaoId);

    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: "Erro ao processar like" });
  }
};