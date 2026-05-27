import { prisma } from '../lib/prisma.js';
import { Comunidade } from '../../mongose/comunidade.js';

//Serviço que retorna todos os tópicos na base de dados
export const findAllTopicos = async () => {
    return await prisma.topico.findMany();
};

//Serviço que retorna um tópico da base de dados
export const findTopicoById = async (id: number) => {
    return await prisma.topico.findUnique({where: { id }})
}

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

//Serviço que retorna todas as comunidades com determinado topico
export const findComunidadeByTopico = async (id: number) => {
    const comunidades = await Comunidade.find({"metadata.topico.id": id}).sort({  timestamp: -1 }).lean();
    return comunidades.map(c => c.metadata)
}
