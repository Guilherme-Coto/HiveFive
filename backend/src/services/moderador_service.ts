import { prisma } from '../lib/prisma.js';

export const adicionarModerador = async (id_utilizador: number, id_comunidade?: number, id_subcomunidade?: number) => {
    return await prisma.moderador.create({
        data: { id_utilizador, id_comunidade: id_comunidade || undefined, id_subcomunidade: id_subcomunidade || undefined }
    });
};

export const removerModerador = async (id: number) => {
    return await prisma.moderador.delete({
        where: { id }
    });
};

export const listarModeradoresDaComunidade = async (id_comunidade: number) => {
    return await prisma.moderador.findMany({
        where: {id_comunidade: id_comunidade
        },
        include: { utilizador: { select: { nome: true, email: true } } }
    });
};

export const listarModeradoresDaSubComunidade = async (id_subcomunidade: number) => {
    return await prisma.moderador.findMany({
        where: {id_subcomunidade: id_subcomunidade
        },
        include: { utilizador: { select: { nome: true, email: true } } }
    });
};

export const findModeradorById = async (id: number) => {
    return await prisma.moderador.findUnique({
    where: { id  },
    });
}
