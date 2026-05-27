import { prisma } from '../lib/prisma.js';
import { PublicacaoMongo } from '../../mongose/publicacao.js';


const utilizadorSelect = {
  id: true,
  nome: true,
  email: true,
  avatar: true,
};


//Serviço que retorna todas as publicações na base de dados (SQL)
export const findAllPublicacoes = async () => {
  return await prisma.publicacao.findMany({
    include: {
      utilizador: {
        select: utilizadorSelect,
      },
      likes: true,
      salvos: true,
    },
    orderBy: {
      id: "desc",
    },
  });
};

//Serviço que retorna uma determinada publicação (SQL)
export const findPublicacaoById = async (id: number) => {
    return await prisma.publicacao.findUnique({
        where: { id },
        include: {
            utilizador: {
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    avatar: true,
                },
            },
        },
    });
};

//Serviço que retorna todas as publicações de uma determinada comunidade
export const findAllPublicacoesComunidadeId = async (comunidadeId: number) => {
  return await prisma.publicacao.findMany({
    where: { comunidadeId },
    include: {
      utilizador: {
        select: utilizadorSelect,
      },
      likes: true,
      salvos: true,
    },
    orderBy: {
      id: "desc",
    },
  });
};

//Serviço que retorna todas as publicações de uma determinada subcomunidade
export const findAllPublicacoesSubComunidadeId = async (subComunidadeId: number) => {
  return await prisma.publicacao.findMany({
    where: { subComunidadeId },
    include: {
      utilizador: {
        select: utilizadorSelect,
      },
      likes: true,
      salvos: true,
    },
    orderBy: {
      id: "desc",
    },
  });
};

//Serviço que cria uma publicação na base de dados e retorna-a (SQL + Mongo)
export const createPublicacao = async (data: {
    mensagem: string;
    tipo: string;
    utilizadorId: number;
    comunidadeId?: number;
    subComunidadeId?: number;
    midia?: string | null;
}) => {

    const {
        mensagem,
        tipo,
        utilizadorId,
        comunidadeId,
        subComunidadeId,
        midia
    } = data;

    const publicacao = await prisma.publicacao.create({
        data: {
            mensagem,
            midia: midia ?? undefined,
            tipo,
            utilizadorId,
            comunidadeId: comunidadeId ?? undefined,
            subComunidadeId: subComunidadeId ?? undefined
        },
        include: {
            utilizador: {
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    avatar: true,
                },
            },
        },
    });

    let comunidade = null;
    let subComunidade = null;

    if (comunidadeId) {
        comunidade = await prisma.comunidade.findUnique({
            where: { id: comunidadeId }
        });
    }

    if (subComunidadeId) {
        subComunidade = await prisma.subComunidade.findUnique({
            where: { id: subComunidadeId }
        });
    }

    await PublicacaoMongo.create({
        metadata: {
            publicacaoId: publicacao.id,
            mensagem,
            midia,
            tipo,
            comunidade: comunidade
                ? { id: comunidade.id, nome: comunidade.nome }
                : null,
            subComunidade: subComunidade
                ? { id: subComunidade.id, nome: subComunidade.nome }
                : null,
            utilizadorId,
            utilizador: {
                id: publicacao.utilizador.id,
                nome: publicacao.utilizador.nome,
                email: publicacao.utilizador.email,
                avatar: publicacao.utilizador.avatar,
            },
            total_likes: publicacao.total_likes
        },
        tipo: "publicacao"
    });

    return publicacao;
};

//Serviço que atualiza uma publicação na base de dados e retorna-a (SQL + Mongo)
export const updatePublicacao = async (
    id: number,
    data: {
        mensagem: string;
        midia?: string;
        tipo: string;
        utilizadorId: number;
        comunidadeId?: number;
        subComunidadeId?: number;
    }
) => {

    const {
        mensagem,
        midia,
        tipo,
        utilizadorId,
        comunidadeId,
        subComunidadeId
    } = data;

    const publicacao = await prisma.publicacao.update({
        where: { id },
        data: {
            mensagem,
            midia,
            tipo,
            utilizadorId,
            comunidadeId,
            subComunidadeId
        },
        include: {
            utilizador: {
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    avatar: true,
                },
            },
        },
    });

    await PublicacaoMongo.findOneAndUpdate(
        { "metadata.publicacaoId": Number(id) },
        {
            $set: {
                "metadata.mensagem": mensagem,
                "metadata.midia": midia,
                "metadata.tipo": tipo,
                "metadata.utilizadorId": utilizadorId,
                "metadata.utilizador": {
                    id: publicacao.utilizador.id,
                    nome: publicacao.utilizador.nome,
                    email: publicacao.utilizador.email,
                    avatar: publicacao.utilizador.avatar,
                },
                "timestamp": new Date()
            }
        }
    );

    return publicacao;
};

//Serviço que elimina uma publicação na base de dados e retorna-a (SQL + Mongo)
export const deletePublicacao = async (id: number) => {

    //remove da base de dados relacional
    const publicacao = await prisma.publicacao.delete({
        where: { id },
        include: {
            utilizador: {
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    avatar: true,
                },
            },
        },
    });

    //remove da base de dados Mongo
    await PublicacaoMongo.deleteOne({
        "metadata.publicacaoId": id
    });

    return publicacao;
};

//Serviço que retorna todos os comentários de uma publicação
export const findComentariosByPublicacao = async (publicacaoId: number) => {
    return await prisma.comentario.findMany({
        where: { publicacaoId },
        include: {
            utilizador: {
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    avatar: true,
                },
            },
        },
        orderBy: {
            id: "asc",
        },
    });
};