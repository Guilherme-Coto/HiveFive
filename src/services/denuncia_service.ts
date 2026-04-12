import { Denuncia } from '../../mongose/denuncia.js';

//Serviço que retorna todas as denúncias na base de dados
export const findAllDenuncias = async () => {
    const denuncias = await Denuncia.find({}).sort({ timestamp: -1 }).lean();
    return denuncias;
};

//Serviço que retorna denúncias pendentes
export const findDenunciasPendentes = async () => {
    const denuncias = await Denuncia.find({ "metadata.estado": "aberto" }).sort({ timestamp: -1 }).lean();
    return denuncias;
};

//Serviço que cria uma denúncia na base de dados e retorna-a
export const createDenuncia = async (denunciante_id: number, alvo_tipo: string, alvo_id: string, motivo: string) => {
    const denuncia = await Denuncia.create({
        denunciante_id,
        metadata: { alvo_tipo, alvo_id, motivo, estado: "aberto", acao_tomada: null },
        timestamp: new Date()
    });
    return denuncia;
};

//Serviço que resolve uma denúncia
export const resolverDenuncia = async (id: string, acao: string, moderador_id: number) => {
    const denuncia = await Denuncia.findByIdAndUpdate(id, {
        $set: { 
            "metadata.estado": "fechado",
            "metadata.acao_tomada": acao,
            "metadata.moderador_id": moderador_id,
            "metadata.data_resolucao": new Date(),
            timestamp: new Date()
        }
    }, { new: true });
    if (!denuncia) throw new Error("Denúncia não encontrada");
    return denuncia;
};

//Serviço que elimina uma denúncia na base de dados
export const deleteDenuncia = async (id: string) => {
    const denuncia = await Denuncia.findByIdAndDelete(id);
    if (!denuncia) throw new Error("Denúncia não encontrada");
    return denuncia;
};