import { Notificacao } from '../../mongose/notificacao.js';

//Serviço que retorna todas as notificações na base de dados
export const findAllNotificacoes = async () => {
    const notificacoes = await Notificacao.find({}).sort({ timestamp: -1 }).lean();
    return notificacoes;
};

//Serviço que retorna uma notificação pelo ID
export const findNotificacaoById = async (id: string) => {
    const notificacao = await Notificacao.findById(id).lean();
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

//Serviço que cria uma notificação na base de dados e retorna-a
export const createNotificacao = async (utilizador_id: number, tipo: string, titulo: string, mensagem: string, metadata?: any) => {
    const notificacao = await Notificacao.create({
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

//Serviço que atualiza uma notificação
export const updateNotificacao = async (id: string, updates: any) => {
    const notificacao = await Notificacao.findByIdAndUpdate(id, updates, { new: true });
    return notificacao;
};

//Serviço que elimina uma notificação na base de dados
export const deleteNotificacao = async (id: string) => {
    const notificacao = await Notificacao.findByIdAndDelete(id);
    if (!notificacao) throw new Error("Notificação não encontrada");
    return notificacao;
};