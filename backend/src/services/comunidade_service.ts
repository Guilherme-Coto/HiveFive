import { prisma } from '../lib/prisma.js';
//import { mongo } from '../lib/mongo.js';
import { Comunidade } from '../../mongose/comunidade.js';
import {PublicacaoMongo } from '../../mongose/publicacao.js';

//Serviço que retorna todas as comunidades na base de dados
export const findAllComunidades = async (nome: string) => {
    let query: any = { "metadata.topico": { $exists: true } }; //filtra para as comunidades apenas

    //caso haja nome adiciona aos filtros
    if (nome) {
        query["metadata.nome"] = { $regex: nome, $options: 'i' }; 
    }

    const comunidades = await Comunidade.find(query)
        .sort({ timestamp: -1 })
        .lean();

    return comunidades.map(c => c.metadata);
};

//Serviço que retorna uma comunidade com um determinado id
export const findComunidadesById = async (id: number) => {
    const comunidade = await prisma.comunidade.findUnique({ where: { id }})
    return comunidade;
}

//Serviço que retorna todas as comunidades que um dado utilizador pertence
export const findComunidadesByUtilizador = async (id: number) => {
    const comunidades = await Comunidade.find({"metadata.membros.id": id, "metadata.topico": { $exists: true}}).sort({  timestamp: -1 }).lean();
    return comunidades.map(c => c.metadata)
}

//Serviço que cria uma comunidade na base de dados e retorna-a
export const createComunidade = async (nome: string, descricao: string, regras: string, topicoId: number) => {
    //insere a comunidade na base de dados SQL
    const comunidade = await prisma.comunidade.create({
        data: { nome, descricao, regras, topicoId}
    }); 

    const id = topicoId; 
    const topico = await prisma.topico.findUnique({ where: { id }});  //vai buscar o tópico

    //insere a comunidade na base de dados Mongo
    await Comunidade.create({
        metadata: {
            comunidadeId: comunidade.id,
            nome: nome,
            descricao: descricao,
            regras: regras,
            topico: {
                nome: topico?.nome, //nesta altura obrigatoriamente vai existir um tópico
                id: topico?.id,
            },
        },
        tipo: "comunidade",
    });

    return comunidade
};

//Serviço que atualiza uma comunidade na base de dados e retorna-a
export const updateComunidade = async (id: number, nome: string, descricao: string, regras: string) => {
    //atualiza os dados na base de dados relacional
    const comunidade = await prisma.comunidade.update({
        where: { id },
        data: { nome, descricao, regras}
    });
    
    //atualiza os dados na base de dados Mongo
    await Comunidade.findOneAndUpdate(
        //encontra pelo id e que seja mesmo uma comunidade
        { "metadata.comunidadeId": id, "metadata.topico": { $exists: true}}, 
        { 
            $set: {  //alterações
                "metadata.nome": nome,
                "metadata.descricao": descricao,
                "metadata.regras" : regras,
                timestamp: new Date()
            } 
        }
    );

    return comunidade
}


export const updateCriadorComunidade = async (id_comunidade: number, id_utilizador: number) => {
    const criador = await prisma.criador.create({
        data: {id_utilizador,  id_comunidade}
    });

    return criador
}


//Serviço que elimina uma comunidade na base de dados e retorna-o
export const deleteComunidade = async (id: number) => {
    const comunidade = await prisma.comunidade.delete({
        where: { id }
    })

    await Comunidade.deleteOne({
        "metadata.comunidadeId": id,  "metadata.topico": { $exists: true}
    });

    return comunidade
}



//Serviço que encontra lista de comunidades com dado nome
export const getComunidadeByNome = async (nome: string) => {
    const comunidades = await Comunidade.find({
        "metadata.nome": { $regex: nome, $options: "i" }, "metadata.topico": { $exists: true}
    }).lean();

    return comunidades.map(c => c.metadata);
};

//Serviço que retorna todos as publicações de uma determinada comunidade na base de dados (Mongo)
export const findAllPublicacoesComunidadeId = async (comunidadeId: number) => {
    const publicacoes = await PublicacaoMongo.find({
        "metadata.ci, menomunidade.id": comunidadeId,  "metadata.topico": { $exists: true}
    })
        .sort({ timestamp: -1 })
        .lean();

    return publicacoes.map(p => p.metadata);
};