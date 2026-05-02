import { prisma } from '../lib/prisma.js';

//Serviço que retorna todos eventos na base de dados
export const findAllEventos = async () => {
    return await prisma.evento.findMany();
};

export const findEvento = async (id:number) => {
    return await prisma.evento.findUnique({
        where: { id },
        select: { comunidadeId: true }
        });
};

//Serviço que cria um evento na base de dados e retorna-o
export const createEvento = async (nome: string, duracao: number, comunidadeId: number, data_inicio: Date) => {
    return await prisma.evento.create({
        data: { nome, duracao, comunidadeId, data_inicio}
    });
};

//Serviço que atualiza um evento na base de dados e retorna-o
export const updateEvento = async (id : number, nome: string, duracao: number, comunidadeId: number, data_inicio: Date) => {
    return await prisma.evento.update({
        where: { id },
        data: { nome, duracao, comunidadeId, data_inicio}
    });
}

//Serviço que elimina um evento na base de dados e retorna-o
export const deleteEvento = async (id: number) => {
    return await prisma.evento.delete({
        where: { id }
    })
}