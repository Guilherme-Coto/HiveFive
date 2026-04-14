import { type Request, type Response } from 'express';
import { toggleSalvar } from "../services/salvo_service.js";

export const salvarPublicacao = async (req: Request, res: Response) => {
  try {
    const utilizadorId = req.user.id;
    const publicacaoId = Number(req.params.publicacaoId);

    if (isNaN(publicacaoId)) {
    return res.status(400).json({ error: "ID inválido" });
    }

    const result = await toggleSalvar(utilizadorId, publicacaoId);

    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: "Erro ao salvar publicação" });
  }
};