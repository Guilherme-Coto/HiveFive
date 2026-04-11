import { prisma } from '../lib/prisma.js';
import { Comunidade } from '../../mongose/comunidade.js';

//Serviço que retorna todas as comunidades na base de dados
export const findAllComunidades = async () => {
    //vai buscar as comunidades diretamente ao mongo ordenadas pelo ordem de inserção
    return await Comunidade.find({}).sort({ timestamp: -1 });
};

//Serviço que cria uma comunidade na base de dados e retorna-a
export const createComunidade = async (nome: string, descricao: string, regras: string, topicoId: number) => {
    //insere a comunidade na base de dados SQL
    const comunidade = await prisma.comunidade.create({
        data: { nome, descricao, regras, topicoId}
    }); 

    //insere a comunidade na base de dados Mongo
    const comunidade_mongo = await Comunidade.create({
        metadata: {
            comunidadeId: comunidade.id,
            nome: nome,
            descricao: descricao,
            regras: regras,
        }
    })

    return comunidade
};

//Serviço que atualiza uma comunidade na base de dados e retorna-a
export const updateComunidade = async (id: number, nome: string, descricao: string, regras: string, topicoId: number) => {
    return await prisma.comunidade.update({
        where: { id },
        data: { nome, descricao, regras, topicoId}
    });
}

//Serviço que elimina uma comunidade na base de dados e retorna-o
export const deleteComunidade = async (id: number) => {
    return await prisma.comunidade.delete({
        where: { id }
    })
}