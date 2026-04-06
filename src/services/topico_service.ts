import { prisma } from '../lib/prisma.js';

//Serviço que retorna todos os tópicos na base de dados
export const findAllTopicos = async () => {
    return await prisma.topico.findMany();
};

//Serviço que cria um tópico na base de dados e retorna-o
export const createTopico = async (nome: string, descricao: string) => {
    return await prisma.topico.create({
        data: { nome, descricao}
    });
};

//Serviço que atualiza um tópico na base de dados e retorna-o
export const updateTopico = async (id: number, nome: string, descricao: string) => {
    return await prisma.topico.update({
        where: { id },
        data: { nome, descricao }
    });
}

//Serviço que elimina um tópico na base de dados e retorna-o
export const deleteTopico = async (id: number) => {
    return await prisma.topico.delete({
        where: { id }
    })
}