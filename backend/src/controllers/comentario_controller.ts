import { type Request, type Response } from 'express';
import * as comentario_service from '../services/comentario_service.ts';
import * as publicacao_service from '../services/publicacao_service.js';
import * as membro_service from '../services/membro_service.js';
import { utilizadorId, comentarioId,comentarioCreateSchema } from '../schemas/comentario_schema.ts';

//Função que chama o serviço de ir buscar todos os comentários
export const getComentarioController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const comentario = await comentario_service.findAllComentarios();
    res.json(comentario); //retorna em formato json todas os comentários
};

//Função que chama o serviço para criar um comentário
export const createComentarioController = async (req: Request, res: Response) => {
    const result = utilizadorId.safeParse({id:req.body.utilizadorId});
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(result.data.id as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar o seu próprio perfil." });
    }
    const publicacao = await publicacao_service.findPublicacaoById(req.body.publicacaoId);
    if (!publicacao) {
        return res.status(404).json({ error: "Publicação não encontrada" });
    }
    let eMembro = null;

    if (publicacao.comunidadeId) {
        eMembro = await membro_service.findMembroCom(req.user.id, Number(publicacao.comunidadeId));
      }
    if (!eMembro && publicacao.subcomunidadeId) {
        eMembro = await membro_service.findMembroSub(req.user.id, Number(publicacao.subcomunidadeId));
      }
    if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence à comunidade da publicação onde quer adiconar um comentario."
            });
        }
    try {
        const result = comentarioCreateSchema.safeParse(req.body);
        
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const newComentario = await comentario_service.createComentario(result.data.comentario, result.data.publicacaoId, result.data.utilizadorId);
        res.status(201).json(newComentario);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};


//Função que chama o serviço para atualizar um comentário
export const atualizarComentarioController = async (req: Request, res: Response) => {
    const comentarioId = Number(req.params.id);
    const comentarioBD = await comentario_service.findComentarioById(comentarioId);
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(comentarioBD.utilizadorId as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar o seu próprio perfil." });
    }

    const publicacao = await publicacao_service.findPublicacaoById(comentarioBD.publicacaoId);
    if (!publicacao) {
        return res.status(404).json({ error: "Publicação não encontrada" });
    }
    let eMembro = null;

    if (publicacao.comunidadeId) {
        eMembro = await membro_service.findMembroCom(req.user.id, Number(publicacao.comunidadeId));
      }
    if (!eMembro && publicacao.subcomunidadeId) {
        eMembro = await membro_service.findMembroSub(req.user.id, Number(publicacao.subcomunidadeId));
      }
    if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence à comunidade da publicação onde quer atualizar o comentario."
            });
        }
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
    const comentarioId = Number(req.params.id);
    const comentarioBD = await comentario_service.findComentarioById(comentarioId);
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(comentarioBD.utilizadorId as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar o seu próprio perfil." });
    }
    const publicacao = await publicacao_service.findPublicacaoById(comentarioBD.publicacaoId);
    if (!publicacao) {
        return res.status(404).json({ error: "Publicação não encontrada" });
    }
    let eMembro = null;

    if (publicacao.comunidadeId) {
        eMembro = await membro_service.findMembroCom(req.user.id, Number(publicacao.comunidadeId));
      }
    if (!eMembro && publicacao.subcomunidadeId) {
        eMembro = await membro_service.findMembroSub(req.user.id, Number(publicacao.subcomunidadeId));
      }
    if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence à comunidade da publicação onde quer eleminar o comentario."
            });
        }

    try{
        const id = Number(req.params.id)
        const comentario_eliminado = await comentario_service.deleteComentario(id)

        res.status(200).json(comentario_eliminado)
    } catch(error){
        res.status(404).json({ error: "Comentário não encontrado" });
    }
}

export const getComentarioByIdController = async (req: Request, res: Response) => {
  const result = comentarioId.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

  const comentario = await comentario_service.findComentarioById(result.data.id);

  if (!comentario) {
    return res.status(404).json({ error: "Comentário não encontrado" });
  }

  res.json(comentario);
};
