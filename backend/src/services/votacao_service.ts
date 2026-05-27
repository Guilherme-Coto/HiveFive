import { Votacao } from '../../mongose/votacao.js';
import { getNextSequenceValue } from '../lib/counter.js';
import { adicionarModerador } from './moderador_service.js';

//Serviço que retorna todas as votações na base de dados
export const findAllVotacoes = async () => {
    const votacoes = await Votacao.find({}).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que retorna uma votação pelo ID numérico
export const findVotacaoById = async (id: number) => {
    const votacao = await Votacao.findOne({ id }).lean();
    return votacao;
};

//Serviço que retorna votações com filtro
export const findVotacoesComFiltro = async (filtro: any) => {
    return await Votacao.find(filtro).sort({ timestamp: -1 }).lean();
};

//Serviço que atualiza uma votação 
export const updateVotacao = async (id: number, updates: any) => {
    const votacao = await Votacao.findOneAndUpdate({ id }, updates, { new: true });
    return votacao;
};

//Serviço que elimina uma votação na base de dados
export const deleteVotacao = async (id: number) => {
    const votacao = await Votacao.findOneAndDelete({ id });
    if (!votacao) throw new Error("Votação não encontrada");
    return votacao;
};

//Serviço que cria uma votação
export const createVotacao = async (
    criador_id: number,
    nome: string,
    descricao: string,
    data_fim: string,
    total_votos_necessarios: number,
    tipo: string,
    extras: any
) => {
    const metadata: any = {
        tipo,
        nome,
        descricao,
        estado: "ativa",
        data_inicio: new Date(),
        data_fim: new Date(data_fim),
        total_votos_necessarios,
        votos_sim: 0,
        votos_nao: 0,
        votos_neutros: 0,
        votantes: []
    };
    
    // Adiciona campos específicos conforme o tipo
    if (tipo === 'comunidade') {
        metadata.comunidade_proposta = extras.comunidade_proposta;
    } else if (tipo === 'moderador') {
        if (extras.comunidade_id) metadata.comunidade_id = extras.comunidade_id;
        if (extras.subcomunidade_id) metadata.subcomunidade_id = extras.subcomunidade_id;
        metadata.candidato_id = extras.candidato_id;
    } else if (tipo === 'evento') {
        metadata.subcomunidade_id = extras.subcomunidade_id;
        metadata.evento_proposto = extras.evento_proposto;
    } else if (tipo === 'subcomunidade') {
        metadata.subcomunidade_proposta = extras.subcomunidade_proposta;
        metadata.comunidade_pai_id = extras.comunidade_pai_id; 
    }
    
    const novoId = await getNextSequenceValue('votacao_id');
    
    const votacao = await Votacao.create({
        id: novoId,
        criador_id,
        metadata,
        timestamp: new Date()
    });
    
    return votacao;
};

//Serviço que regista um voto
export const votar = async (id: number, utilizador_id: number, voto: string) => {
    const votacao = await Votacao.findOne({ id });
    if (!votacao) throw new Error("Votação não encontrada");
    
    const meta = votacao.metadata;
    if (meta.estado !== "ativa") throw new Error("Votação já fechada");
    if (new Date() > new Date(meta.data_fim)) throw new Error("Votação expirou");
    
    const jaVotou = meta.votantes.some((v: any) => v.utilizador_id === utilizador_id);
    if (jaVotou) throw new Error("Utilizador já votou");
    
    let incSim = 0, incNao = 0, incNeutro = 0;
    if (voto === "sim") incSim = 1;
    if (voto === "nao") incNao = 1;
    if (voto === "neutro") incNeutro = 1;
    
    const novosVotosSim = meta.votos_sim + incSim;
    
    let novoEstado = "ativa";
    let resultado = null;
    if (novosVotosSim >= meta.total_votos_necessarios) {
        novoEstado = "aprovada";
        resultado = "aprovada";
        
        // Criar recurso conforme o tipo
        try {
            if (meta.tipo === 'moderador') {
                if (meta.comunidade_id) {
                    await adicionarModerador(meta.candidato_id, meta.comunidade_id, undefined);
                    console.log(`Moderador ${meta.candidato_id} adicionado à comunidade ${meta.comunidade_id}`);
                } else if (meta.subcomunidade_id) {
                    await adicionarModerador(meta.candidato_id, undefined, meta.subcomunidade_id);
                    console.log(`Moderador ${meta.candidato_id} adicionado à subcomunidade ${meta.subcomunidade_id}`);
                }
            }
        } catch (error) {
            console.error('Erro ao adicionar moderador:', error);
        }
    }
    
    const updated = await Votacao.findOneAndUpdate(
        { id },
        {
            $push: { "metadata.votantes": { utilizador_id, voto } },
            $inc: {
                "metadata.votos_sim": incSim,
                "metadata.votos_nao": incNao,
                "metadata.votos_neutros": incNeutro
            },
            $set: {
                "metadata.estado": novoEstado,
                "metadata.resultado": resultado,
                timestamp: new Date()
            }
        },
        { new: true }
    );
    
    return updated;
};

//Serviço que retorna todas as votações em que um utilizador votou
export const findVotacoesByUtilizador = async (utilizador_id: number) => {
    const votacoes = await Votacao.find({
        "metadata.votantes.utilizador_id": utilizador_id
    }).sort({ timestamp: -1 }).lean();
    return votacoes;
};