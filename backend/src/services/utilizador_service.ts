import { prisma } from '../lib/prisma.js';
import bcrypt from 'bcryptjs';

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

export const findUserByEmail = async (email: string) => {
    return await prisma.utilizador.findUnique({
    where: { email }
    });
}

export const createUser = async (nome: string, email: string, password: string, avatar?: string) => {
    const hashedPassword = await bcrypt.hash(password, 10);

    return await prisma.utilizador.create({
        data: { nome, email, password: hashedPassword, avatar: avatar || null  },
        select: {
            id: true,
            nome: true,
            email: true,
            avatar: true,
            }
    });
};

export const updateUser = async (id: number, data: { nome?: string, email?: string, password?: string, avatar?: string }) => {
    return await prisma.utilizador.update({
        where: { id },
        data: data,
        select: {
            id: true,
            nome: true,
            email: true,
            avatar: true,
            }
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

//Serviço que retorna todos as publicações de um determinado user (SQL)
export const findPublicacoesByUser = async (utilizadorId: number) => {
    return await prisma.publicacao.findMany({
        where: { utilizadorId },
    });
};

//Serviço que retorna todos os comentários do user
export const findComentariosByUser = async (utilizadorId: number) => {
  return await prisma.comentario.findMany({
    where: { utilizadorId },
  });
};

export const findSalvosByUser = async (utilizadorId: number) => {
  return await prisma.salvo.findMany({
    where: { utilizadorId },
    include: {
      publicacao: true,
    },
  });
};