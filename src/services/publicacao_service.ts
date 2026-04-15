import { prisma } from '../lib/prisma.js';
import { PublicacaoMongo } from '../../mongose/publicacao.js';

//Serviço que retorna todos as publicações na base de dados (FEED - Mongo)
export const findAllPublicacoes = async () => {
    //vai buscar as publicações diretamente ao mongo ordenadas por data
    const publicacoes = await PublicacaoMongo.find({})
        .sort({ timestamp: -1 })
        .lean();

    return publicacoes.map(p => p.metadata); //retorna apenas os metadados
};

//Serviço que retorna todos as publicações de uma determinada comunidade na base de dados (Mongo)
export const findAllPublicacoesComunidadeId = async (comunidadeId: number) => {
    const publicacoes = await PublicacaoMongo.find({
        "metadata.comunidade.id": comunidadeId
    })
        .sort({ timestamp: -1 })
        .lean();

    return publicacoes.map(p => p.metadata);
};

//Serviço que retorna todos as publicações de um determinado user (SQL)
export const findPublicacoesByUser = async (utilizadorId: number) => {
    return await prisma.publicacao.findMany({
        where: { utilizadorId },
    });
};

//Serviço que retorna uma determinada publicação (SQL)
export const findPublicacaoById = async (id: number) => {
    return await prisma.publicacao.findUnique({
        where: { id },
    });
};

//Serviço que cria uma publicação na base de dados e retorna-a (SQL + Mongo)
export const createPublicacao = async (
    mensagem: string,
    midia: string,
    tipo: string,
    comunidadeId: number,
    utilizadorId: number
) => {

    //insere a publicação na base de dados SQL
    const publicacao = await prisma.publicacao.create({
        data: { mensagem, midia, tipo, comunidadeId, utilizadorId }
    });

    //vai buscar a comunidade associada
    const comunidade = await prisma.comunidade.findUnique({
        where: { id: comunidadeId }
    });

    //insere a publicação na base de dados Mongo
    await PublicacaoMongo.create({
        metadata: {
            publicacaoId: publicacao.id,
            mensagem: mensagem,
            midia: midia,
            tipo: tipo,
            comunidade: {
                id: comunidade?.id,
                nome: comunidade?.nome,
            },
            utilizadorId: utilizadorId,
        },
        tipo: "publicacao",
    });

    return publicacao;
};

//Serviço que atualiza uma publicação na base de dados e retorna-a (SQL + Mongo)
export const updatePublicacao = async (
    id: number,
    mensagem: string,
    midia: string,
    tipo: string,
    comunidadeId: number,
    utilizadorId: number
) => {

    //atualiza os dados na base de dados relacional
    const publicacao = await prisma.publicacao.update({
        where: { id },
        data: { mensagem, midia, tipo, comunidadeId, utilizadorId }
    });

    //atualiza os dados na base de dados Mongo
    await PublicacaoMongo.findOneAndUpdate(
        { "metadata.publicacaoId": id }, //encontra pelo id
        {
            $set: {
                "metadata.mensagem": mensagem,
                "metadata.midia": midia,
                "metadata.tipo": tipo,
                timestamp: new Date()
            }
        }
    );

    return publicacao;
};

//Serviço que elimina uma publicação na base de dados e retorna-a (SQL + Mongo)
export const deletePublicacao = async (id: number) => {

    //remove da base de dados relacional
    const publicacao = await prisma.publicacao.delete({
        where: { id }
    });

    //remove da base de dados Mongo
    await PublicacaoMongo.deleteOne({
        "metadata.publicacaoId": id
    });

    return publicacao;
};