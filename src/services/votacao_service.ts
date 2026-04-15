import { Votacao } from '../../mongose/votacao.js';

//Serviço que retorna todas as votações na base de dados
export const findAllVotacoes = async () => {
    const votacoes = await Votacao.find({}).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que retorna votações ativas
export const findVotacoesAtivas = async () => {
    const agora = new Date();
    const votacoes = await Votacao.find({ 
        "metadata.estado": "ativa",
        "metadata.data_fim": { $gt: agora }
    }).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que cria uma votação na base de dados e retorna-a
export const createVotacao = async (criador_id: number, nome: string, descricao: string, data_fim: string, total_votos_necessarios: number) => {
    const votacao = await Votacao.create({
        criador_id,
        metadata: {
            nome,
            descricao,
            estado: "ativa",
            data_inicio: new Date(),
            data_fim: new Date(data_fim),  // ← converter string para Date
            total_votos_necessarios,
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
    // Verificar se a votação existe e está ativa
    const votacao = await Votacao.findById(id);
    if (!votacao) throw new Error("Votação não encontrada");
    
    const meta = votacao.metadata;
    if (meta.estado !== "ativa") throw new Error("Votação já fechada");
    if (new Date() > new Date(meta.data_fim)) throw new Error("Votação expirou");
    
    // Verificar se já votou
    const jaVotou = meta.votantes.some((v: any) => v.utilizador_id === utilizador_id);
    if (jaVotou) throw new Error("Utilizador já votou");
    
    let incSim = 0, incNao = 0, incNeutro = 0;
    if (voto === "sim") incSim = 1;
    if (voto === "nao") incNao = 1;
    if (voto === "neutro") incNeutro = 1;
    
    const novosVotosSim = meta.votos_sim + incSim;
    
    // Determinar novo estado
    let novoEstado = "ativa";
    let resultado = null;
    if (novosVotosSim >= meta.total_votos_necessarios) {
        novoEstado = "aprovada";
        resultado = "aprovada";
    }
    
    // Atualizar com findByIdAndUpdate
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
    // Primeiro buscar a votação para saber os votos
    const votacao = await Votacao.findById(id);
    if (!votacao) throw new Error("Votação não encontrada");
    
    const resultado = votacao.metadata.votos_sim >= votacao.metadata.total_votos_necessarios ? "aprovada" : "rejeitada";
    
    // Atualizar com findByIdAndUpdate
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