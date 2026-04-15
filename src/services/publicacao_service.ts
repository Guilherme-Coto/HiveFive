import { prisma } from '../lib/prisma.js';

//Serviço que retorna todos as publicações na base de dados
export const findAllPublicacoes = async () => {
    return await prisma.publicacao.findMany();
};

//Serviço que retorna todos as publicações de uma determinada comunidade na base de dados
export const findAllPublicacoesComunidadeId = async (comunidadeId: number) => {
    console.log("aallallal")
    return await prisma.publicacao.findMany({
        where: { comunidadeId },
    });
};

//Serviço que retorna todos as publicações de um determinado user
export const findPublicacoesByUser = async (utilizadorId: number) => {
  return await prisma.publicacao.findMany({
    where: { utilizadorId },
  });
};

//Serviço que retorna uma determinada publicação
export const findPublicacaoById = async (id: number) => {
  return await prisma.publicacao.findUnique({
    where: { id },
  });
};

//Serviço que cria um publicação na base de dados e retorna-a
export const createPublicacao = async (mensagem: string, midia: string, tipo: string, comunidadeId: number, utilizadorId: number) => {
    return await prisma.publicacao.create({
        data: { mensagem, midia, tipo, comunidadeId, utilizadorId}
    });
};

//Serviço que atualiza uma publicação na base de dados e retorna-a
export const updatePublicacao = async (id: number, mensagem: string, midia: string, tipo: string, comunidadeId: number, utilizadorId: number) => {
    return await prisma.publicacao.update({
        where: { id },
        data: { mensagem, midia, tipo, comunidadeId, utilizadorId }
    });
}

//Serviço que elimina uma publicação na base de dados e retorna-a
export const deletePublicacao = async (id: number) => {
    return await prisma.publicacao.delete({
        where: { id }
    })
}