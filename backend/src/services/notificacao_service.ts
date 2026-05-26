import { Notificacao } from '../../mongose/notificacao.js';
import { getNextSequenceValue } from '../lib/counter.js';

//Serviço que retorna todas as notificações na base de dados
export const findAllNotificacoes = async () => {
    const notificacoes = await Notificacao.find({}).sort({ timestamp: -1 }).lean();
    return notificacoes;
};

//Serviço que retorna uma notificação pelo ID (agora número)
export const findNotificacaoById = async (id: number) => {
    const notificacao = await Notificacao.findOne({ id }).lean();
    return notificacao;
};

//Serviço que retorna todas as notificações de um utilizador
export const findNotificacoesByUtilizador = async (utilizador_id: number) => {
    const notificacoes = await Notificacao.find({ utilizador_id }).sort({ timestamp: -1 }).lean();
    return notificacoes;
};

//Serviço que retorna notificações lidas de um utilizador
export const findNotificacoesLidasByUtilizador = async (utilizador_id: number) => {
    const notificacoes = await Notificacao.find({ 
        utilizador_id, 
        "metadata.lida": true 
    }).sort({ timestamp: -1 }).lean();
    return notificacoes;
};

//Serviço que retorna notificações não lidas de um utilizador
export const findNotificacoesNaoLidasByUtilizador = async (utilizador_id: number) => {
    const notificacoes = await Notificacao.find({ 
        utilizador_id, 
        "metadata.lida": false 
    }).sort({ timestamp: -1 }).lean();
    return notificacoes;
};

//Serviço que cria uma notificação na base de dados e retorna-a (com ID auto-increment)
export const createNotificacao = async (utilizador_id: number, tipo: string, titulo: string, mensagem: string, metadata?: any) => {
    const novoId = await getNextSequenceValue('notificacao_id');
    
    const notificacao = await Notificacao.create({
        id: novoId,
        utilizador_id,
        metadata: {
            tipo,
            titulo,
            mensagem,
            lida: false,
            ...metadata
        },
        timestamp: new Date()
    });
    return notificacao;
};

//Serviço que atualiza uma notificação - CORRIGIDO com merge do metadata
export const updateNotificacao = async (id: number, updates: any) => {
    const notificacaoExistente = await Notificacao.findOne({ id });
    if (!notificacaoExistente) return null;
    
    // Se houver metadata, fazer merge com o existente
    if (updates.metadata) {
        updates.metadata = {
            ...notificacaoExistente.metadata,
            ...updates.metadata
        };
    }
    
    const notificacao = await Notificacao.findOneAndUpdate(
        { id }, 
        { $set: updates }, 
        { new: true }
    );
    return notificacao;
};

//Serviço que elimina uma notificação na base de dados
export const deleteNotificacao = async (id: number) => {
    const notificacao = await Notificacao.findOneAndDelete({ id });
    if (!notificacao) throw new Error("Notificação não encontrada");
    return notificacao;
};