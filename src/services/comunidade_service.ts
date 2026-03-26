import { prisma } from '../lib/prisma.js';

export const findAllComunidades = async () => {
    return await prisma.comunidade.findMany();
};

export const createComunidade = async (nome: string, descricao: string, regras: string) => {
    return await prisma.comunidade.create({
        data: { nome, descricao, regras}
    });
};

