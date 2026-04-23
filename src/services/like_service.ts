import { prisma } from "../lib/conexoes_bd.js";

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
      utilizador: true,
    },
  });
};

// DELETE like direto
export const deleteLike = async (utilizadorId: number, publicacaoId: number) => {
  const existing = await prisma.like.findUnique({
    where: {
      utilizadorId_publicacaoId: {
        utilizadorId,
        publicacaoId,
      },
    },
  });

  if (!existing) {
    return { liked: false, message: "Like não existe" };
  }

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
};