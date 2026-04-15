import { type Request, type Response } from 'express';
import * as publicacao_service from '../services/publicacao_service.js';
import { prisma } from '../lib/prisma.js';
import { idParamSchema } from '../schemas/publicacao_schema.js';
//Função que chama o serviço de ir buscar todas as publicações
export const getPublicacaoController = async (req: Request, res: Response) => {
    const publicacao = await publicacao_service.findAllPublicacoes();
    res.json(publicacao); //retorna em formato json todas as publicações
};

//Função que chama o serviço de ir buscar todas as publicações de determinada comunidade
export const getPublicacaoComunidadeIdController = async (req: Request, res: Response) => {
    const comunidadeId = Number(req.params.id) 
    const result = idParamSchema.safeParse(req.params);

    if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
    
    const publicacao = await publicacao_service.findAllPublicacoesComunidadeId(comunidadeId);
    res.json(publicacao); //retorna em formato json todas as publicações de uma certa comunidade
};

//Função que chama o serviço de ir buscar todas as publicações de um utilizador
export const getPublicacoesByUserController = async (req: Request, res: Response) => {
  const utilizadorId = Number(req.params.utilizadorId);

  if (isNaN(utilizadorId)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const publicacoes = await publicacao_service.findPublicacoesByUser(utilizadorId);
  res.json(publicacoes);
};

//Função que chama o serviço de ir buscar determinada publicação
export const getPublicacaoByIdController = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const publicacao = await publicacao_service.findPublicacaoById(id);

  if (!publicacao) {
    return res.status(404).json({ error: "Publicação não encontrada" });
  }

  res.json(publicacao);
};

//Função que chama o serviço para criar uma publicação
export const createPublicacaoController = async (req: Request, res: Response) => {
  try {
    const { mensagem, midia, tipo, comunidadeId, utilizadorId } = req.body;

    if (!mensagem || !tipo || !comunidadeId) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const publicacao = await prisma.publicacao.create({
      data: {
        mensagem,
        midia,
        tipo,
        comunidadeId,
        utilizadorId,
      },
    });

    return res.json(publicacao);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao criar publicação" });
  }
};

//Função que chama o serviço para atualizar uma publicação
export const atualizarPublicacaoController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const { mensagem, midia, tipo, comunidadeId, utilizadorId } = req.body;
        const Publicacao_atualizada = await publicacao_service.updatePublicacao(id, mensagem, midia, tipo, comunidadeId, utilizadorId)
        
        //Caso a publicação não tenha sido atualizada
        if (!Publicacao_atualizada) {
            return res.status(404).json({ error: "Publicação não encontrada" });
        }

        res.status(200).json(Publicacao_atualizada)
    } catch(error){
        res.status(400).json({ error: "Invalid data" });
    }
}

//Função que chama o serviço para eliminar uma publicação
export const eliminarPublicacaoController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const publicacao_eliminada = await publicacao_service.deletePublicacao(id)

        res.status(200).json(publicacao_eliminada)
    } catch(error){
        res.status(404).json({ error: "Publicação não encontrada" });
    }
}