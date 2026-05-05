import { type Request, type Response } from 'express';
import * as publicacao_service from '../services/publicacao_service.js';
import * as membro_service from '../services/membro_service.js';
import { publicacaoCreateSchema } from '../schemas/publicacao_schema.js';

//Função que chama o serviço de ir buscar todas as publicações
export const getPublicacaoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const publicacao = await publicacao_service.findAllPublicacoes();
    res.json(publicacao); //retorna em formato json todas as publicações
};

//Função que chama o serviço de ir buscar determinada publicação
export const getPublicacaoByIdController = async (req: Request, res: Response) => {
  if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
   }
  const id = Number(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const publicacao = await publicacao_service.findPublicacaoById(id);
  let eMembro = null;

  if (publicacao.comunidadeId) {
    eMembro = await membro_service.findMembroCom(req.user.id, Number(publicacao.comunidadeId));
  }
  if (!eMembro && publicacao.subcomunidadeId) {
    eMembro = await membro_service.findMembroSub(req.user.id, Number(publicacao.subcomunidadeId));
  }
  if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence à comunidade da publicação que deseja ver."
        });
    }

  if (!publicacao) {
    return res.status(404).json({ error: "Publicação não encontrada" });
  }

  res.json(publicacao);
};

//Função que chama o serviço para criar um comentário
export const createPublicacaoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(req.body.utilizadorId as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode criar uma publicacao no seu próprio perfil." });
    }
    let eMembro = null;
    if (req.body.comunidadeId != null) {
        eMembro = await membro_service.findMembroCom(req.user.id, Number(req.body.comunidadeId));
    }
    if (req.body.subComunidadeId != null) {
        eMembro = await membro_service.findMembroSub(req.user.id, Number(req.body.subComunidadeId));
    }
    if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence a esta comunidade."
            });
        }
    const result = publicacaoCreateSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues
        });
    }

    const {
        mensagem,
        midia,
        tipo,
        utilizadorId,
        comunidadeId,
        subComunidadeId
    } = result.data;

    try {
        const newPublicacao = await publicacao_service.createPublicacao(
            mensagem,
            midia,
            tipo,
            utilizadorId,
            comunidadeId,
            subComunidadeId
        );

        return res.status(201).json(newPublicacao);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Erro interno" });
    }
};
//Função que chama o serviço para atualizar uma publicação
export const atualizarPublicacaoController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const publicacao = await publicacao_service.findPublicacaoById(Number(req.params.id))
    const requestedId = parseInt(publicacao.utilizadorId as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar uma publicação sua." });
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
            error: "Acesso negado. Não pertence à comunidade da publicação que deseja atulizar."
           });
       }
    try{
        const id = Number(req.params.id)
        const { mensagem, midia, tipo, utilizadorId, comunidadeId, subComunidadeId } = req.body;
        const Publicacao_atualizada = await publicacao_service.updatePublicacao(id, mensagem, midia, tipo, utilizadorId, comunidadeId, subComunidadeId)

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
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const publicacao = await publicacao_service.findPublicacaoById(Number(req.params.id))
    const requestedId = parseInt(publicacao.utilizadorId as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode eliminar uma publicação sua." });
    }
    let eMembro = null;

    if (publicacao.comunidadeId) {
        eMembro = await membro_service.findMembroCom(req.user.id, Number(publicacao.comunidadeId));
     }
    if (!eMembro && publicacao.subComunidadeId) {
        eMembro = await membro_service.findMembroSub(req.user.id, Number(publicacao.subComunidadeId));
    }
    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence à comunidade da publicação que deseja eliminar."
           });
       }
    try{
        const id = Number(req.params.id)
        const publicacao_eliminada = await publicacao_service.deletePublicacao(id)

        res.status(200).json(publicacao_eliminada)
    } catch(error){
        res.status(404).json({ error: "Publicação não encontrada" });
    }
}

export const getComentariosByPublicacaoController = async (req: Request, res: Response) => {
  if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
  const publicacaoId = Number(req.params.id);

  if (isNaN(publicacaoId)) {
    return res.status(400).json({ error: "ID inválido" });
  }
  const publicacao = await publicacao_service.findPublicacaoById(publicacaoId)
  let eMembro = null;

  if (publicacao.comunidadeId) {
      eMembro = await membro_service.findMembroCom(req.user.id, Number(publicacao.comunidadeId));
  }
  if (publicacao.subComunidadeId) {
      eMembro = await membro_service.findMembroSub(req.user.id, Number(publicacao.subComunidadeId));
  }
  if (!eMembro) {
      return res.status(403).json({
          error: "Acesso negado. Não pertence à comunidade da publicação que deseja ver."
          });
       }


  const comentarios = await publicacao_service.findComentariosByPublicacao(publicacaoId);

  res.json(comentarios);
};