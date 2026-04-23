import { prisma } from '../lib/conexoes_bd.js';

//Serviço que retorna todos os comentários na base de dados
export const findAllComentarios = async () => {
    return await prisma.comentario.findMany();
};

//Serviço que cria um comentário na base de dados e retorna-o
export const createComentario = async (comentario: string, publicacaoId: number, utilizadorId: number) => {
    return await prisma.comentario.create({
        data: { comentario, publicacaoId, utilizadorId}
    });
};

//Serviço que atualiza um comentário na base de dados e retorna-o
export const updateComentario = async (id: number, comentario: string, publicacaoId: number, utilizadorId: number) => {
    return await prisma.comentario.update({
        where: { id },
        data: { comentario, publicacaoId, utilizadorId }
    });
}

//Serviço que elimina um comentário na base de dados e retorna-o
export const deleteComentario = async (id: number) => {
    return await prisma.comentario.delete({
        where: { id }
    })
}

//Serviço que retorna determinado comentario
export const findComentarioById = async (id: number) => {
  return await prisma.comentario.findUnique({
    where: { id },
  });
};
