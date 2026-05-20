import { prisma } from '../lib/prisma.js';
import { Comunidade } from '../../mongose/comunidade.js';

//Serviço que retorna todas as sub comunidades na base de dados
export const findAllSubComunidades = async (nome: string) => {
    let query: any = { "metadata.comunidadePai": { $exists: true } }; //filtra para as comunidades apenas

    //caso haja nome adiciona aos filtros
    if (nome) {
        query["metadata.nome"] = { $regex: nome, $options: 'i' }; 
    }

    const subcomunidades = await Comunidade.find(query)
        .sort({ timestamp: -1 })
        .lean();

    return subcomunidades.map(s => s.metadata);
    
};

//Serviço que retorna uma subcomunidade com um determinado id
export const findSubComunidadesById = async (id: number) => {
    const comunidade = await prisma.subComunidade.findUnique({ where: { id }})
    return comunidade;
}

//Serviço que retorna todas as sub-comunidades de uma dada comunidade na base de dados
export const findAllSubComunidadesByComunidade = async (id: number) => {
    //vai buscar apenas as subcomunidades
    const comunidades = await Comunidade.find({"metadata.comunidadePai": id}).sort({ timestamp: -1 }).lean();
    return comunidades.map(c => c.metadata); //retorna apenas os metadados
}

//Serviço que retorna todas as comunidades que um dado utilizador pertence
export const findSubComunidadesByUtilizador = async (id: number) => {
    const comunidades = await Comunidade.find({"metadata.membros.id": id,"metadata.comunidadePai": { $exists: true }}).sort({  timestamp: -1 }).lean();
    return comunidades.map(c => c.metadata)
}

//Serviço que cria uma sub-comunidade na base de dados e retorna-a
export const createSubComunidade = async (nome: string, descricao: string, regras: string, comunidadePaiId: number) => {
    const sub_comunidade = await prisma.subComunidade.create({
        data: { nome, descricao, regras, comunidadePaiId}
    });

    //vai buscar a comunidade pai
    const comunidade = await Comunidade.findOne({"metadata.comunidadeId": comunidadePaiId}).lean(); 
    const topicoInfo = (comunidade?.metadata as any)?.topico; //filtra o topico

    await Comunidade.create({
        metadata: {
            comunidadeId: sub_comunidade.id,
            nome: nome,
            descricao: descricao,
            regras: regras,
            topico: {
                nome: topicoInfo?.nome,
                id: topicoInfo?.id,
            },
            comunidadePai: comunidadePaiId,
        },
    });

    return sub_comunidade;
};

//Serviço que atualiza uma sub-comunidade na base de dados e retorna-a
export const updateSubComunidade = async (id : number, nome: string, descricao: string, regras: string) => {
    const subcomunidade = await prisma.subComunidade.update({
        where: { id },
        data: { nome, descricao, regras }
    });

    //atualiza os dados na base de dados Mongo
    await Comunidade.findOneAndUpdate(
        { "metadata.comunidadeId": id , "metadata.comunidadePai": { $exists: true } }, //encontra pelo id
        { 
            $set: {  //alterações
                "metadata.nome": nome,
                "metadata.descricao": descricao,
                "metadata.regras" : regras,
                timestamp: new Date()
            } 
        }
    );

    return subcomunidade;
}

//Serviço que elimina uma sub-comunidade na base de dados e retorna-a
export const deleteSubComunidade = async (id: number) => {
    const comunidade = await prisma.subComunidade.delete({
        where: { id }
    })

    await Comunidade.deleteOne({
        "metadata.comunidadeId": id,"metadata.comunidadePai": { $exists: true }
    });

    return comunidade
}