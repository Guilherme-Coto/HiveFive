import { Votacao } from '../../mongose/votacao.js';

//Serviço que retorna todas as votações na base de dados
export const findAllVotacoes = async () => {
    const votacoes = await Votacao.find({}).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que retorna votações ativas
export const findVotacoesAtivas = async () => {
    const votacoes = await Votacao.find({ 
        "metadata.estado": "ativa",
        "metadata.data_fim": { $gt: new Date() }
    }).sort({ timestamp: -1 }).lean();
    return votacoes;
};

//Serviço que cria uma votação na base de dados e retorna-a
export const createVotacao = async (criador_id: number, nome: string, descricao: string, data_fim: Date, total_votos_necessarios: number) => {
    const votacao = await Votacao.create({
        criador_id,
        metadata: {
            nome,
            descricao,
            estado: "ativa",
            data_inicio: new Date(),
            data_fim,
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
    const votacao = await Votacao.findById(id);
    if (!votacao) throw new Error("Votação não encontrada");
    
    const meta = votacao.metadata;
    if (meta.estado !== "ativa") throw new Error("Votação já fechada");
    if (new Date() > meta.data_fim) throw new Error("Votação expirou");
    
    const jaVotou = meta.votantes.some((v: any) => v.utilizador_id === utilizador_id);
    if (jaVotou) throw new Error("Utilizador já votou");
    
    meta.votantes.push({ utilizador_id, voto });
    if (voto === "sim") meta.votos_sim++;
    if (voto === "nao") meta.votos_nao++;
    if (voto === "neutro") meta.votos_neutros++;
    
    if (meta.votos_sim >= meta.total_votos_necessarios) {
        meta.estado = "aprovada";
        meta.resultado = "aprovada";
    }
    
    votacao.timestamp = new Date();
    await votacao.save();
    return votacao;
};

//Serviço que fecha uma votação manualmente
export const fecharVotacao = async (id: string) => {
    const votacao = await Votacao.findByIdAndUpdate(id, {
        $set: {
            "metadata.estado": "fechada",
            "metadata.resultado": { $cond: { if: { $gte: ["$metadata.votos_sim", "$metadata.total_votos_necessarios"] }, then: "aprovada", else: "rejeitada" } },
            timestamp: new Date()
        }
    }, { new: true });
    if (!votacao) throw new Error("Votação não encontrada");
    return votacao;
};

//Serviço que elimina uma votação na base de dados
export const deleteVotacao = async (id: string) => {
    const votacao = await Votacao.findByIdAndDelete(id);
    if (!votacao) throw new Error("Votação não encontrada");
    return votacao;
};