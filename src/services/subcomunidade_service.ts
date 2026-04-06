import { prisma } from '../lib/prisma.js';

//Serviço que retorna todas as sub comunidades na base de dados
export const findAllSubComunidades = async () => {
    return await prisma.subComunidade.findMany();
};

//Serviço que cria uma sub-comunidade na base de dados e retorna-a
export const createSubComunidade = async (nome: string, descricao: string, regras: string, comunidadePaiId: number) => {
    return await prisma.subComunidade.create({
        data: { nome, descricao, regras, comunidadePaiId}
    });
};

//Serviço que atualiza uma sub-comunidade na base de dados e retorna-a
export const updateSubComunidade = async (id : number, nome: string, descricao: string, regras: string, comunidadePaiId: number) => {
    return await prisma.subComunidade.update({
        where: { id },
        data: { nome, descricao, regras, comunidadePaiId}
    });
}

//Serviço que elimina uma sub-comunidade na base de dados e retorna-a
export const deleteSubComunidade = async (id: number) => {
    return await prisma.subComunidade.delete({
        where: { id }
    })
}