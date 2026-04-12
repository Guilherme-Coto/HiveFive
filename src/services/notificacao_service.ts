import { Notificacao } from '../../mongose/notificacao.js';

//Serviço que retorna todas as notificações de um utilizador
export const findNotificacoesByUser = async (utilizador_id: number) => {
    const notificacoes = await Notificacao.find({ utilizador_id }).sort({ timestamp: -1 }).lean();
    return notificacoes;
};

//Serviço que cria uma notificação na base de dados e retorna-a
export const createNotificacao = async (utilizador_id: number, tipo: string, titulo: string, mensagem: string) => {
    const notificacao = await Notificacao.create({
        utilizador_id,
        metadata: { tipo, titulo, mensagem, lida: false },
        timestamp: new Date()
    });
    return notificacao;
};

//Serviço que marca notificação como lida
export const marcarComoLida = async (id: string) => {
    const notificacao = await Notificacao.findByIdAndUpdate(id, {
        $set: { "metadata.lida": true, timestamp: new Date() }
    }, { new: true });
    if (!notificacao) throw new Error("Notificação não encontrada");
    return notificacao;
};

//Serviço que elimina uma notificação na base de dados
export const deleteNotificacao = async (id: string) => {
    const notificacao = await Notificacao.findByIdAndDelete(id);
    if (!notificacao) throw new Error("Notificação não encontrada");
    return notificacao;
};