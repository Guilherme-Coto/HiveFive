import { type Request, type Response } from 'express';
import { prisma } from "../lib/prisma.js";
import * as salvo_service from "../services/salvo_service.js";
import * as membro_service from '../services/membro_service.js';
import * as publicacao_service from '../services/publicacao_service.js';

export const createSalvoController = async (req: Request, res: Response) => {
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
            error: "Acesso negado. Não pertence à comunidade da publicação que deseja guradar."
        });
    }
  try {
    const utilizadorId = req.user.id;
    const publicacaoId = Number(req.params.publicacaoId);

    if (isNaN(publicacaoId)) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const result = await salvo_service.toggleSalvar(utilizadorId, publicacaoId);

    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao salvar publicação" });
  }
};

export const getSalvoController = async (req: Request, res: Response) => {
  if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
   }
  try {
    const utilizadorId = req.user.id;

    const salvos = await salvo_service.findSalvoById(utilizadorId);

    return res.json(salvos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao buscar salvos" });
  }
};
