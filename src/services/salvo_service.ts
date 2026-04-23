import { prisma } from '../lib/conexoes_bd.js';

export const toggleSalvar = async (utilizadorId: number, publicacaoId: number) => {
  const existing = await prisma.salvo.findUnique({
    where: {
      utilizadorId_publicacaoId: {
        utilizadorId,
        publicacaoId,
      },
    },
  });

  if (existing) {
    await prisma.salvo.delete({
      where: { id: existing.id },
    });

    return { saved: false };
  }

  await prisma.salvo.create({
    data: {
      utilizadorId,
      publicacaoId,
    },
  });

  return { saved: true };
};

export const findSalvoById = async (utilizadorId: number) => {
  return await prisma.salvo.findMany({
    where: {
      utilizadorId,
    },
    include: {
      publicacao: true,
    },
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