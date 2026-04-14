import { prisma } from '../lib/prisma.js';

export const toggleLike = async (utilizadorId: number, publicacaoId: any) => {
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
      where: { id: existing.id },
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