import { type Request, type Response } from 'express';
import * as membro_service from '../services/membro_service.js'
import { membroSchema, comunidadeID } from '../schemas/membro_schema.js';
import * as subcomunidade_service from '../services/subcomunidade_service.js';

//Função que chama o serviço para juntar alguém a uma dada comunidade
export const joinUtilizadorToComunidadeController = async (req: Request,res: Response) => {
    return joinUtilizadorToComunidadeRealController(req,res,"comunidade");
};

//Função que chama o serviço para juntar alguém a uma dada subcomunidade
export const joinUtilizadorToSubComunidadeController = async (req: Request,res: Response) => {
    return joinUtilizadorToComunidadeRealController(req,res,"subcomunidade");
};

//Função que chama o serviço para tirar alguém de uma dada comunidade
export const unjoinUtilizadorToComunidadeController = async(req: Request, res: Response) => {
    unjoinUtilizadorToComunidadeRealController(req, res, "comunidade");
}

//Função que chama o serviço para tirar alguém de uma dada subcomunidade
export const unjoinUtilizadorToSubComunidadeController = async(req: Request, res: Response) => {
    unjoinUtilizadorToComunidadeRealController(req, res, "subcomunidade");
}

//Função real que chama o serviço para juntar alguém a uma dada comunidade ou subcomunidade
export const joinUtilizadorToComunidadeRealController = async (req: Request,res: Response,tipo: string) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const parsed = membroSchema.safeParse(req.body);

        if (!parsed.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsed.error.issues
            });
        }
        const parsedID = comunidadeID.safeParse(req.params);
        
        if (!parsedID.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsedID.error.issues
            });
        }
        if (tipo === "subcomunidade"){
            const comunidadeInfo = await subcomunidade_service.findSubComunidadesById(parsedID.data.id)
            console.log(comunidadeInfo)
            const comunidadePai = comunidadeInfo.comunidadePaiId
            console.log(comunidadePai)
            const membro = await membro_service.findMembroCom(parsed.data.id_utilizador,comunidadePai) || false
            console.log(membro)
            if (!membro){
                return res.status(422).json({
                error: "Não é membro da comunidade Pai",
                });
            }
        }
        

        const requestedId = parsed.data.id_utilizador;

        if (req.user.id !== requestedId) {
            return res.status(403).json({
                error: "Apenas pode adicionar-se a si próprio."
            });
        }

        const registo_membro =
            await membro_service.joinUtilizadorToComunidade(
                parsed.data.id_utilizador,
                parsedID.data.id,
                tipo
            );

        return res.status(201).json({
            message: "Entrada na comunidade realizada com sucesso.",
            data: registo_membro
        });

    } catch (error) {
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};

//Função real que chama o serviço para tirar alguém de uma dada comunidade ou subcomunidade
export const unjoinUtilizadorToComunidadeRealController = async (req: Request,res: Response,tipo: string) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                error: "Utilizador não autenticado."
            });
        }

        const parsed = membroSchema.safeParse(req.body);

        if (!parsed.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsed.error.issues
            });
        }

        const parsedID = comunidadeID.safeParse(req.params);
        
        if (!parsedID.success) {
            return res.status(422).json({
                error: "Dados inválidos.",
                details: parsedID.error.issues
            });
        }
        

        const requestedId = parsed.data.id_utilizador;

        if (req.user.id !== requestedId) {
            return res.status(403).json({
                error: "Apenas pode remover-se a si próprio."
            });
        }

        const registo_membro =
            await membro_service.unjoinUtilizadorToComunidade(
                parsed.data.id_utilizador,
                parsedID.data.id,
                tipo
            );

        return res.status(200).json({
            message: "Saiu da comunidade com sucesso.",
            data: registo_membro
        });

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
};