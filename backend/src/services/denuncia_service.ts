import { Denuncia } from '../../mongose/denuncia.js';
import { getNextSequenceValue } from '../lib/counter.js';
import { createNotificacao } from './notificacao_service.js';
import { findPublicacaoById } from './publicacao_service.js';
import { findComentarioById } from './comentario_service.js';

// Serviço que retorna todas as denúncias na base de dados
export const findAllDenuncias = async () => {
    const denuncias = await Denuncia.find({}).sort({ timestamp: -1 }).lean();
    return denuncias;
};

// Serviço que retorna uma denúncia pelo ID
export const findDenunciaById = async (id: number) => {
    const denuncia = await Denuncia.findOne({ id }).lean();
    return denuncia;
};

// Serviço que retorna denúncias com filtro
export const findDenunciasComFiltro = async (filtro: any) => {
    return await Denuncia.find(filtro).sort({ timestamp: -1 }).lean();
};

// Serviço que retorna denúncias por tipo de alvo
export const findDenunciasByTipoAlvo = async (alvo_tipo: string) => {
    const denuncias = await Denuncia.find({ "metadata.alvo_tipo": alvo_tipo }).sort({ timestamp: -1 }).lean();
    return denuncias;
};

// Serviço que retorna denúncias feitas por um utilizador
export const findDenunciasByDenunciante = async (denunciante_id: number) => {
    const denuncias = await Denuncia.find({ denunciante_id }).sort({ timestamp: -1 }).lean();
    return denuncias;
};

// Serviço que verifica se um utilizador já denunciou um alvo
export const hasDenunciado = async (denunciante_id: number, alvo_tipo: string, alvo_id: string) => {
    const denuncia = await Denuncia.findOne({
        denunciante_id: denunciante_id,
        "metadata.alvo_tipo": alvo_tipo,
        "metadata.alvo_id": alvo_id
    });
    return !!denuncia;
};

// Serviço que cria uma denúncia na base de dados
export const createDenuncia = async (denunciante_id: number, alvo_tipo: string, alvo_id: string, motivo: string) => {
    const jaDenunciou = await hasDenunciado(denunciante_id, alvo_tipo, alvo_id);
    if (jaDenunciou) throw new Error("Já denunciou este conteúdo anteriormente");
    
    const novoId = await getNextSequenceValue('denuncia_id');
    
    const denuncia = await Denuncia.create({
        id: novoId,
        denunciante_id: denunciante_id,
        metadata: {
            alvo_tipo: alvo_tipo,
            alvo_id: alvo_id,
            motivo: motivo,
            estado: "aberto",
            acao_tomada: null
        },
        timestamp: new Date()
    });

    try {
        if (alvo_tipo === 'utilizador') {
            const utilizadorDenunciadoId = parseInt(alvo_id);
            if (!isNaN(utilizadorDenunciadoId)) {
                await createNotificacao(
                    utilizadorDenunciadoId,
                    'DENUNCIA_RECEBIDA',
                    'Recebeste uma denúncia',
                    `Recebeste uma denúncia com o motivo: "${motivo.substring(0, 100)}"`,
                    {
                        denuncia_id: novoId,
                        denunciante_id: denunciante_id,
                        motivo: motivo,
                        alvo_tipo: alvo_tipo,
                        alvo_id: alvo_id
                    }
                );
            }
        } 
        else if (alvo_tipo === 'publicacao') {
            const publicacao = await findPublicacaoById(parseInt(alvo_id));
            if (publicacao && publicacao.utilizadorId) {
                await createNotificacao(
                    publicacao.utilizadorId,
                    'DENUNCIA_RECEBIDA',
                    'A sua publicação foi denunciada',
                    `A sua publicação foi denunciada com o motivo: "${motivo.substring(0, 100)}"`,
                    {
                        denuncia_id: novoId,
                        denunciante_id: denunciante_id,
                        publicacao_id: parseInt(alvo_id),
                        motivo: motivo
                    }
                );
            }
        }
        else if (alvo_tipo === 'comentario') {
            const comentario = await findComentarioById(parseInt(alvo_id));
            if (comentario && comentario.utilizadorId) {
                await createNotificacao(
                    comentario.utilizadorId,
                    'DENUNCIA_RECEBIDA',
                    'O seu comentário foi denunciado',
                    `O seu comentário foi denunciado com o motivo: "${motivo.substring(0, 100)}"`,
                    {
                        denuncia_id: novoId,
                        denunciante_id: denunciante_id,
                        comentario_id: parseInt(alvo_id),
                        motivo: motivo
                    }
                );
            }
        }
    } catch (error) {
        console.error('Erro ao criar notificação:', error);
    }

    return denuncia;
};

// Serviço que atualiza uma denúncia
export const updateDenuncia = async (id: number, updates: any) => {
    const denuncia = await Denuncia.findOneAndUpdate({ id }, { $set: updates }, { new: true });
    return denuncia;
};

// Serviço que elimina uma denúncia
export const deleteDenuncia = async (id: number) => {
    const denuncia = await Denuncia.findOneAndDelete({ id });
    if (!denuncia) throw new Error("Denúncia não encontrada");
    return denuncia;
};