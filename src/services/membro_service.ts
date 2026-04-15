import { prisma } from '../lib/prisma.js';
//import { mongo } from '../lib/mongo.js';
import { Comunidade } from '../../mongose/comunidade.js';

//Serviço que faz com que um utilizador se junte à sub-comunidade
export const joinUtilizadorToComunidade = async(id_utilizador: number, id_comunidade: number, tipo: string) => {
    const membro = await prisma.membro.create({
        data: {id_utilizador, id_comunidade, tipo }
    }); 

    const id = id_utilizador; //para procurar na tabela utilizadors
    const utilizador = await prisma.utilizador.findUnique({ where: { id }})

    await Comunidade.findOneAndUpdate(
        { "metadata.comunidadeId": id_comunidade }, //encontra pelo id
        { 
           $push: { "metadata.membros": {
                id: id_utilizador,
                nome: utilizador?.nome //o ? é apenas por sintaxe, porque aqui é garantido que o utilizador exista
           }}
        }
    );

    return membro;
}