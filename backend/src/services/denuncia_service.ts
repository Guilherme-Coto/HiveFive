import { Denuncia } from '../../mongose/denuncia.js';
import { getNextSequenceValue } from '../lib/counter.js';

//Serviço que retorna todas as denúncias na base de dados
export const findAllDenuncias = async () => {
    const denuncias = await Denuncia.find({}).sort({ timestamp: -1 }).lean();
    return denuncias;
};

//Serviço que retorna uma denúncia pelo ID (agora número)
export const findDenunciaById = async (id: number) => {
    const denuncia = await Denuncia.findOne({ id }).lean();
    return denuncia;
};

//Serviço que retorna denúncias com filtro
export const findDenunciasComFiltro = async (filtro: any) => {
    return await Denuncia.find(filtro).sort({ timestamp: -1 }).lean();
};

//Serviço que retorna denúncias por tipo de alvo
export const findDenunciasByTipoAlvo = async (alvo_tipo: string) => {
    const denuncias = await Denuncia.find({ "metadata.alvo_tipo": alvo_tipo }).sort({ timestamp: -1 }).lean();
    return denuncias;
};

//Serviço que retorna denúncias feitas por um utilizador
export const findDenunciasByDenunciante = async (denunciante_id: number) => {
    const denuncias = await Denuncia.find({ denunciante_id }).sort({ timestamp: -1 }).lean();
    return denuncias;
};

//Serviço que verifica se um utilizador já denunciou um alvo
export const hasDenunciado = async (denunciante_id: number, alvo_tipo: string, alvo_id: string) => {
    const denuncia = await Denuncia.findOne({
        denunciante_id,
        "metadata.alvo_tipo": alvo_tipo,
        "metadata.alvo_id": alvo_id
    });
    return !!denuncia;
};

//Serviço que cria uma denúncia na base de dados e retorna-a (com ID auto-increment)
export const createDenuncia = async (denunciante_id: number, alvo_tipo: string, alvo_id: string, motivo: string) => {
    // Verificar se já denunciou
    const jaDenunciou = await hasDenunciado(denunciante_id, alvo_tipo, alvo_id);
    if (jaDenunciou) throw new Error("Já denunciou este conteúdo anteriormente");
    
    const novoId = await getNextSequenceValue('denuncia_id');
    
    const denuncia = await Denuncia.create({
        id: novoId,
        denunciante_id,
        metadata: {
            alvo_tipo,
            alvo_id,
            motivo,
            estado: "aberto",
            acao_tomada: null
        },
        timestamp: new Date()
    });
    return denuncia;
};

//Serviço que atualiza uma denúncia (agora por id numérico)
export const updateDenuncia = async (id: number, updates: any) => {
    const denuncia = await Denuncia.findOneAndUpdate({ id }, { $set: updates }, { new: true });
    return denuncia;
};

//Serviço que elimina uma denúncia na base de dados
export const deleteDenuncia = async (id: number) => {
    const denuncia = await Denuncia.findOneAndDelete({ id });
    if (!denuncia) throw new Error("Denúncia não encontrada");
    return denuncia;
};