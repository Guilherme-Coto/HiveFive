import { prisma } from '../lib/prisma.js';
//import { mongo } from '../lib/mongo.js';
import { Comunidade } from '../../mongose/comunidade.js';

//Serviço que faz com que um utilizador se junte à sub-comunidade
export const joinUtilizadorToComunidade = async(id_utilizador: number, id_comunidade: number, tipo: string) => {
    const membro = await prisma.membro.create({
        data: {id_utilizador, id_comunidade, tipo }
    }); 
    
    await Comunidade.find({ "metadata.comunidadePai": { $exists: true } });
    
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