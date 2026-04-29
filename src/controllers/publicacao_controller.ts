import { type Request, type Response } from 'express';
import * as publicacao_service from '../services/publicacao_service.js';
import { publicacaoCreateSchema } from '../schemas/publicacao_schema.js';

//Função que chama o serviço de ir buscar todas as publicações
export const getPublicacaoController = async (req: Request, res: Response) => {
    const publicacao = await publicacao_service.findAllPublicacoes();
    res.json(publicacao); //retorna em formato json todas as publicações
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

//Função que chama o serviço para criar um comentário
export const createPublicacaoController = async (req: Request, res: Response) => {
    try {
        const result = publicacaoCreateSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        if (!result.data.mensagem || !result.data.utilizadorID || !result.data.comunidadeID || !result.data.tipo || !result.data.midia) {
          return res.status(400).json({ error: "Invalid data" });
        }

        const newPublicacao = await publicacao_service.createPublicacao(result.data.mensagem, result.data.midia, result.data.tipo, result.data.comunidadeID, result.data.utilizadorID);
        res.status(201).json(newPublicacao);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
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

export const getComentariosByPublicacaoController = async (req: Request, res: Response) => {
  const publicacaoId = Number(req.params.id);

  if (isNaN(publicacaoId)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const comentarios = await publicacao_service.findComentariosByPublicacao(publicacaoId);

  res.json(comentarios);
};