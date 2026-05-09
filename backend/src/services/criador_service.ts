import { prisma } from '../lib/prisma.js';

export const adicionarCriador = async (id_utilizador: number, id_comunidade?: number, id_subcomunidade?: number) => {
    const utilizadorExiste = await prisma.utilizador.findUnique({
        where: { id: id_utilizador }
    });

    const criadorJaExiste = await prisma.criador.findFirst({
        where: {
            OR: [
                { id_comunidade: id_comunidade },
                { id_subcomunidade: id_comunidade }
            ]
        },
    });

    return await prisma.criador.create({
        data: { id_utilizador, id_comunidade: id_comunidade || null, id_subcomunidade: id_subcomunidade || null }
    });
};

export const removerCriador = async (id: number) => {
    return await prisma.criador.delete({
        where: { id }
    });
};

export const listarCriador = async(id_comunidade: number) => {
    return await prisma.criador.findMany({
        where: {
            OR: [
                { id_comunidade: id_comunidade },
                { id_subcomunidade: id_comunidade }
            ]
        },
        select: {id:true, id_utilizador:true, utilizador: { select: { nome: true, email: true } } }
    });
};


export const listarTodosCriador = async() => {
    return await prisma.criador.findMany();
};

export const findCriadorById = async(id: number) => {
    return await prisma.criador.findUnique({
        where:{id}
    });
}