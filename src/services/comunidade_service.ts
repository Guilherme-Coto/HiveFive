import { prisma } from '../lib/prisma.js';

export const findAllComunidades = async () => {
    return await prisma.comunidade.findMany();
};

export const createComunidade = async (nome: string, descricao: string, regras: string, topicoId: number) => {
    return await prisma.comunidade.create({
        data: { nome, descricao, regras, topicoId}
    });
};

export const updateComunidade = async (id: number, nome: string, descricao: string, regras: string, topicoId: number) => {
    return await prisma.comunidade.update({
        where: { id },
        data: { nome, descricao, regras, topicoId}
    });
}