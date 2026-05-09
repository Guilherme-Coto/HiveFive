import { prisma } from "../lib/prisma.js";

export const toggleLike = async (utilizadorId: number, publicacaoId: number) => {
  const existing = await prisma.like.findUnique({
    where: {
      utilizadorId_publicacaoId: {
        utilizadorId,
        publicacaoId,
      },
    },
  });

  if (existing) {
    await prisma.like.delete({
      where: {
        utilizadorId_publicacaoId: {
          utilizadorId,
          publicacaoId,
        },
      },
    });

    await prisma.publicacao.update({
      where: { id: publicacaoId },
      data: {
        total_likes: { decrement: 1 },
      },
    });

    return { liked: false };
  }

  await prisma.like.create({
    data: {
      utilizadorId,
      publicacaoId,
    },
  });

  await prisma.publicacao.update({
    where: { id: publicacaoId },
    data: {
      total_likes: { increment: 1 },
    },
  });

  return { liked: true };
};

// GET likes de uma publicação
export const getLikesByPublicacao = async (publicacaoId: number) => {
  return await prisma.like.findMany({
    where: { publicacaoId },
    include: {
      utilizador: {
        select: {
                    id: true,
                    nome: true,
                    email: true,
                    avatar: true 
                }
      }
    },
  });
};

