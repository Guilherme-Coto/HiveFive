import { type Request, type Response } from 'express';
import { prisma } from "../lib/conexoes_bd.js";
import * as salvo_service from "../services/salvo_service.js";
export const createSalvoController = async (req: Request, res: Response) => {
  try {
    const utilizadorId = 1;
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
  try {
    const utilizadorId = 1; 

    const salvos = await salvo_service.findSalvoById(utilizadorId);

    return res.json(salvos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao buscar salvos" });
  }
};

export const getSalvosByUserController = async (req: Request, res: Response) => {
  const utilizadorId = Number(req.params.utilizadorId);

  if (isNaN(utilizadorId)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const salvos = await salvo_service.findSalvosByUser(utilizadorId);

  res.json(salvos);
};

export const eliminarSalvoController = async (req: Request, res: Response) => {
  try {
    const utilizadorId = 1;
    const publicacaoId = Number(req.params.publicacaoId);

    if (isNaN(publicacaoId)) {
      return res.status(400).json({ error: "Dados inválidos" });
    }

    await prisma.salvo.delete({
      where: {
        utilizadorId_publicacaoId: {
          utilizadorId,
          publicacaoId,
        },
      },
    });

    return res.json({ saved: false });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao remover salvo" });
  }
};