import { prisma } from '../lib/prisma.js';
//import { mongo } from '../lib/mongo.js';
import { Comunidade } from '../../mongose/comunidade.js';
import { id } from 'zod/v4/locales';

//Serviço que faz com que um utilizador se junte à comunidade ou sub-comunidade
export const joinUtilizadorToComunidade = async(id_utilizador: number, id_comunidade: number, tipo: string) => {
    const membroExistente = await prisma.membro.findFirst({
        where: {
            id_utilizador: id_utilizador,
            id_comunidade: id_comunidade,
            tipo: tipo
        }
    });

    if (membroExistente) {
        throw new Error("O utilizador já faz parte desta comunidade.");
    }
    
    const membro = await prisma.membro.create({
        data: {id_utilizador, id_comunidade, tipo }
    }); 
    
    if(tipo == "comunidade"){
        await Comunidade.findOneAndUpdate(
            { 
                "metadata.comunidadeId": id_comunidade,//encontra pelo id
                "metadata.topico": { $exists: true} //só se for comunidade
            }, 
            { 
                $push: { "metadata.membros": {
                        id: id_utilizador,
                }}
            }
        );
    }
    else{
        await Comunidade.findOneAndUpdate(
            { 
                "metadata.comunidadeId": id_comunidade,//encontra pelo id
                "metadata.comunidadePai": { $exists: true } //só se for subcomunidade
            }, 
            { 
                $push: { "metadata.membros": {
                        id: id_utilizador,
                }}
            }
        );
    }

    return membro;
}

//Serviço que faz com que um utilizador saia da comunidade ou sub-comunidade
export const unjoinUtilizadorToComunidade = async(id_utilizador: number, id_comunidade: number, tipo: string) => {
    const membro = await prisma.membro.findFirst({
        where: { id_utilizador, id_comunidade, tipo }
    });

    if(!membro){
        throw new Error("O utilizador não pertence a este comunidade");
    }
  
    await prisma.membro.delete({ where: { id: membro.id } });
    
    if(tipo == "comunidade"){
        await Comunidade.findOneAndUpdate(
        { 
            "metadata.comunidadeId": id_comunidade,//encontra pelo id
            "metadata.topico": { $exists: true} //só se for comunidade
        }, 
        { 
            $pull: { 
                "metadata.membros": {
                    id: Number(id_utilizador) 
            }}
        }
    );
    }
    else{
        await Comunidade.findOneAndUpdate(
        { 
            "metadata.comunidadeId": id_comunidade,//encontra pelo id
            "metadata.comunidadePai": { $exists: true } //só se for subcomunidade
        }, 
        { 
            $pull: { 
                "metadata.membros": {
                    id: Number(id_utilizador) 
            }}
        }
        );
    }
    
    return membro;
}

//Função responsável por ir buscar os membros de uma dada comunidade
export const listAllComunitidadesMembros = async(id_comunidade: number, tipo: string) => {
    //vai buscar todos os membros de uma comunidade pelo prisma
   const membros = await prisma.membro.findMany({
        where: {
            id_comunidade: id_comunidade, 
            tipo: tipo,
        },
        include: {
            utilizador: {
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    avatar: true 
                }
            },
        } 
    });

    return membros
}

export const findMembroSub = async(id_utilizador:number, id_comunidade:number) =>{
    return await prisma.membro.findUnique({
    where: {
        id_utilizador_id_comunidade_tipo: {
                    id_utilizador: id_utilizador,
                    id_comunidade: id_comunidade,
                    tipo: "subcomunidade"
    }
    }
  });
};

export const findMembroCom = async(id_utilizador:number, id_comunidade:number) =>{
    return await prisma.membro.findUnique({
        where: {
            id_utilizador_id_comunidade_tipo: {
                        id_utilizador: id_utilizador,
                        id_comunidade: id_comunidade,
                        tipo: "comunidade"
            }
        }
  });
};

