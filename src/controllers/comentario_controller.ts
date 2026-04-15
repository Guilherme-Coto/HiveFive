import { type Request, type Response } from 'express';
import * as comentario_service from '../services/comentario_service.ts';

//Função que chama o serviço de ir buscar todos os comentários
export const getComentarioController = async (req: Request, res: Response) => {
    const comentario = await comentario_service.findAllComentarios();
    res.json(comentario); //retorna em formato json todas os comentários
};

//Função que chama o serviço para criar um comentário
export const createComentarioController = async (req: Request, res: Response) => {
    try {
        const comentario = req.body.comentario;
        const publicacaoId = Number(req.body.publicacaoId);
        const utilizadorId = Number(req.body.utilizadorId);
        const newComentario = await comentario_service.createComentario(comentario, publicacaoId, utilizadorId);
        res.status(201).json(newComentario);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar um comentário
export const atualizarComentarioController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const { comentario, publicacaoId, utilizadorId } = req.body;
        const comentario_atualizado = await comentario_service.updateComentario(id, comentario, publicacaoId, utilizadorId)
        
        //Caso o comentário não tenha sido atualizado
        if (!comentario_atualizado) {
            return res.status(404).json({ error: "Comentário não encontrado" });
        }

        res.status(200).json(comentario_atualizado)
    } catch(error){
        res.status(400).json({ error: "Invalid data" });
    }
}

//Função que chama o serviço para eliminar um comentário
export const eliminarComentarioController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const comentario_eliminado = await comentario_service.deleteComentario(id)

        res.status(200).json(comentario_eliminado)
    } catch(error){
        res.status(404).json({ error: "Comentário não encontrado" });
    }
}

export const getComentarioByIdController = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const comentario = await comentario_service.findComentarioById(id);

  if (!comentario) {
    return res.status(404).json({ error: "Comentário não encontrado" });
  }

  res.json(comentario);
};


export const getComentariosByPublicacaoController = async (req: Request, res: Response) => {
  const publicacaoId = Number(req.params.publicacaoId);

  if (isNaN(publicacaoId)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const comentarios = await comentario_service.findComentariosByPublicacao(publicacaoId);

  res.json(comentarios);
};


export const getComentariosByUserController = async (req: Request, res: Response) => {
  const utilizadorId = Number(req.params.utilizadorId);

  if (isNaN(utilizadorId)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const comentarios = await comentario_service.findComentariosByUser(utilizadorId);

  res.json(comentarios);
};