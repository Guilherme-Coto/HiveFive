import { prisma } from '../lib/prisma.js';

export const findAllUsers = async () => {
    return await prisma.utilizador.findMany();
};

export const createUser = async (nome: string, email: string, password: string, avatar: string) => {
    return await prisma.utilizador.create({
        data: { nome, email, password, avatar }
    });
};