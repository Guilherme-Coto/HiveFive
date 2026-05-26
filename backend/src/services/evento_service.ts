import { prisma } from '../lib/prisma.js';
import { Chat } from '../../mongose/chat.js'

//Serviço que retorna todos eventos na base de dados
export const findAllEventos = async () => {
    return await prisma.evento.findMany();
};

//Serviço que retorna um evento com o dado id
export const findEvento = async (id:number) => {
    return await prisma.evento.findUnique({
        where: { id },
    });
};

//Serviço que cria um evento na base de dados e retorna-o
export const createEvento = async (nome: string, duracao: number, comunidadeId: number, data_inicio: Date) => {
    const evento = await prisma.evento.create({
        data: { nome, duracao, comunidadeId, data_inicio}
    });

    //só existe um chat por evento 
    await Chat.create({
        evento_id: evento.id,
        metadata: {
            //aqui vão ficar as mensagens
        },
    });

    return evento;
};

//Serviço que atualiza um evento na base de dados e retorna-o
export const updateEvento = async (id : number, nome: string, duracao: number, data_inicio: Date) => {
    return await prisma.evento.update({
        where: { id },
        data: { nome, duracao, data_inicio}
    });
}

//Serviço que elimina um evento na base de dados e retorna-o
export const deleteEvento = async (id: number) => {
    return await prisma.evento.delete({
        where: { id }
    })
}

//Serviço que retorna os eventos de uma dada comunidade
export const getEventosByComunidade = async (comunidadeId: number) => {
    return await prisma.evento.findMany({
        where: { comunidadeId }
    })
}