import { prisma } from '../lib/conexoes_bd.js';

export const findAllUsers = async () => {
    return await prisma.utilizador.findMany({
        select:{
            id: true,
            nome: true,
            email: true,
            avatar: true
            }
    });
};

export const findOneUser = async (id: number) => {
    return await prisma.utilizador.findUnique({
        where: {id},
        select:{
            id: true,
            nome: true,
            email: true,
            avatar: true
            }
        });
}

export const createUser = async (nome: string, email: string, password: string, avatar?: string) => {
    return await prisma.utilizador.create({
        data: { nome, email, password, avatar: avatar || null  }
    });
};

export const updateUser = async (id: number, data: { nome?: string, email?: string, password?: string, avatar?: string }) => {
    return await prisma.utilizador.update({
        where: { id },
        data: data
    });
}

export const deleteUser = async (id: number) => {
    return await prisma.utilizador.delete({
        where: { id }
    })
}

export const loginUser = async(email:string, password:string) => {
    const utilizador = await prisma.utilizador.findUnique({
        where: { email }
    });
    if (!utilizador) {
        throw new Error("Utilizador não encontrado.");
    }
    return await prisma.sessao.create({
      data: {
            id_utilizador: utilizador.id
        },
        include: {
            utilizador: {
                select: { nome: true, email: true, avatar: true }
            }
        }
    })
}