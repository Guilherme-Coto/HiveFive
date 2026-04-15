import { Denuncia } from '../../mongose/denuncia.js';

//Serviço que retorna todas as denúncias na base de dados
export const findAllDenuncias = async () => {
    const denuncias = await Denuncia.find({}).sort({ timestamp: -1 }).lean();
    return denuncias;
};

//Serviço que retorna uma denúncia pelo ID
export const findDenunciaById = async (id: string) => {
    const denuncia = await Denuncia.findById(id).lean();
    return denuncia;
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

//Serviço que cria uma denúncia na base de dados e retorna-a
export const createDenuncia = async (denunciante_id: number, alvo_tipo: string, alvo_id: string, motivo: string) => {
    const denuncia = await Denuncia.create({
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

//Serviço que atualiza uma denúncia
export const updateDenuncia = async (id: string, updates: any) => {
    const denuncia = await Denuncia.findByIdAndUpdate(id, updates, { new: true });
    return denuncia;
};

//Serviço que elimina uma denúncia na base de dados
export const deleteDenuncia = async (id: string) => {
    const denuncia = await Denuncia.findByIdAndDelete(id);
    if (!denuncia) throw new Error("Denúncia não encontrada");
    return denuncia;
};