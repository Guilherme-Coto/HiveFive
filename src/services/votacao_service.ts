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

//Serviço que retorna votações por tipo (comunidade, moderador, evento)
export const findVotacoesByTipo = async (tipo: string) => {
    const votacoes = await Votacao.find({ "metadata.tipo": tipo }).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que retorna votações ativas por tipo
export const findVotacoesAtivasByTipo = async (tipo: string) => {
    const agora = new Date();
    const votacoes = await Votacao.find({
        "metadata.tipo": tipo,
        "metadata.estado": "ativa",
        "metadata.data_fim": { $gt: agora }
    }).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que retorna votações terminadas por tipo
export const findVotacoesTerminadasByTipo = async (tipo: string) => {
    const agora = new Date();
    const votacoes = await Votacao.find({
        "metadata.tipo": tipo,
        $or: [
            { "metadata.estado": { $ne: "ativa" } },
            { "metadata.data_fim": { $lte: agora } }
        ]
    }).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que retorna votações de uma comunidade específica
export const findVotacoesByComunidade = async (comunidade_id: number) => {
    const votacoes = await Votacao.find({
        "metadata.comunidade_id": comunidade_id
    }).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que retorna votações ativas (genérico)
export const findVotacoesAtivas = async () => {
    const agora = new Date();
    const votacoes = await Votacao.find({
        "metadata.estado": "ativa",
        "metadata.data_fim": { $gt: agora }
    }).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que atualiza uma votação
export const updateVotacao = async (id: string, updates: any) => {
    const votacao = await Votacao.findByIdAndUpdate(id, updates, { new: true });
    return votacao;
};

//Serviço que cria uma votação de abertura de comunidade
export const createVotacaoComunidade = async (
    criador_id: number,
    nome: string,
    descricao: string,
    data_fim: string,
    total_votos_necessarios: number,
    comunidade_proposta: string
) => {
    const votacao = await Votacao.create({
        criador_id,
        metadata: {
            tipo: "comunidade",
            nome,
            descricao,
            estado: "ativa",
            data_inicio: new Date(),
            data_fim: new Date(data_fim),
            total_votos_necessarios,
            comunidade_proposta,
            votos_sim: 0,
            votos_nao: 0,
            votos_neutros: 0,
            votantes: []
        },
        timestamp: new Date()
    });
    return votacao;
};

//Serviço que cria uma votação para moderadores dentro de uma comunidade
export const createVotacaoModerador = async (
    criador_id: number,
    nome: string,
    descricao: string,
    data_fim: string,
    total_votos_necessarios: number,
    comunidade_id: number,
    candidato_id: number
) => {
    const votacao = await Votacao.create({
        criador_id,
        metadata: {
            tipo: "moderador",
            nome,
            descricao,
            estado: "ativa",
            data_inicio: new Date(),
            data_fim: new Date(data_fim),
            total_votos_necessarios,
            comunidade_id,
            candidato_id,
            votos_sim: 0,
            votos_nao: 0,
            votos_neutros: 0,
            votantes: []
        },
        timestamp: new Date()
    });
    return votacao;
};

//Serviço que cria uma votação para dar início a um evento dentro de uma comunidade
export const createVotacaoEvento = async (
    criador_id: number,
    nome: string,
    descricao: string,
    data_fim: string,
    total_votos_necessarios: number,
    comunidade_id: number,
    evento_proposto: string
) => {
    const votacao = await Votacao.create({
        criador_id,
        metadata: {
            tipo: "evento",
            nome,
            descricao,
            estado: "ativa",
            data_inicio: new Date(),
            data_fim: new Date(data_fim),
            total_votos_necessarios,
            comunidade_id,
            evento_proposto,
            votos_sim: 0,
            votos_nao: 0,
            votos_neutros: 0,
            votantes: []
        },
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

//Serviço que fecha uma votação manualmente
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