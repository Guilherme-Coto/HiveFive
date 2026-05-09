import { Votacao } from '../../mongose/votacao.js';

//Serviço que retorna todas as votações na base de dados
export const findAllVotacoes = async () => {
    const votacoes = await Votacao.find({}).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que retorna uma votação pelo ID
export const findVotacaoById = async (id: string) => {
    const votacao = await Votacao.findById(id).lean();
    return votacao;
};

//Serviço que retorna votações com filtro
export const findVotacoesComFiltro = async (filtro: any) => {
    return await Votacao.find(filtro).sort({ timestamp: -1 }).lean();
};

//Serviço que atualiza uma votação
export const updateVotacao = async (id: string, updates: any) => {
    const votacao = await Votacao.findByIdAndUpdate(id, updates, { new: true });
    return votacao;
};

//Serviço que fecha uma votação manualmente (mantido para uso interno)
export const fecharVotacao = async (id: string) => {
    const votacao = await Votacao.findById(id);
    if (!votacao) throw new Error("Votação não encontrada");
    
    const resultado = votacao.metadata.votos_sim >= votacao.metadata.total_votos_necessarios ? "aprovada" : "rejeitada";
    
    const updated = await Votacao.findByIdAndUpdate(
        id,
        {
            $set: {
                "metadata.estado": "fechada",
                "metadata.resultado": resultado,
                timestamp: new Date()
            }
        },
        { new: true }
    );
    
    return updated;
};

//Serviço que elimina uma votação na base de dados
export const deleteVotacao = async (id: string) => {
    const votacao = await Votacao.findByIdAndDelete(id);
    if (!votacao) throw new Error("Votação não encontrada");
    return votacao;
};


//Serviço que cria uma votação de abertura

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
        metadata.comunidade_id = extras.comunidade_id;
        metadata.candidato_id = extras.candidato_id;
    } else if (tipo === 'evento') {
        metadata.comunidade_id = extras.comunidade_id;
        metadata.evento_proposto = extras.evento_proposto;
    }
    
    const votacao = await Votacao.create({
        criador_id,
        metadata,
        timestamp: new Date()
    });
    
    return votacao;
};

//Serviço que regista um voto
export const votar = async (id: string, utilizador_id: number, voto: string) => {
    const votacao = await Votacao.findById(id);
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
    }
    
    const updated = await Votacao.findByIdAndUpdate(
        id,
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