import { prisma } from '../lib/prisma.js';

//Serviço que retorna todos os tópicos na base de dados
export const findAllPublicacoes = async () => {
    return await prisma.publicacao.findMany();
};

//Serviço que cria um tópico na base de dados e retorna-o
export const createPublicacao = async (mensagem: string, midia: string, tipo: string, comunidadeId: number, utilizadorId: number) => {
    return await prisma.publicacao.create({
        data: { mensagem, midia, tipo, comunidadeId, utilizadorId}
    });
};

//Serviço que atualiza um tópico na base de dados e retorna-o
export const updatePublicacao = async (id: number, mensagem: string, midia: string, tipo: string, comunidadeId: number, utilizadorId: number) => {
    return await prisma.publicacao.update({
        where: { id },
        data: { mensagem, midia, tipo, comunidadeId, utilizadorId }
    });
}

//Serviço que elimina um tópico na base de dados e retorna-o
export const deletePublicacao = async (id: number) => {
    return await prisma.publicacao.delete({
        where: { id }
    })
}