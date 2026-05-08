import { type Request, type Response } from 'express';
import * as subcomunidade_service from '../services/subcomunidade_service.js';
import * as membro_service from '../services/membro_service.js';
import * as moderador_service from '../services/moderador_service.js';
import * as criador_service from '../services/criador_service.js';

//Função que chama o serviço de ir buscar todas as sub-comunidades
export const getSubComunidadesController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const subcomunidade = await subcomunidade_service.findAllSubComunidades();
    res.json(subcomunidade); //retorna em formato json todas as sub-comunidades
};

//Função que chama o serviço para criar uma sub-comunidade
export const createSubComunidadeController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const eMembro = await membro_service.findMembroCom(req.user.id, Number(req.body.comunidadePaiId))
    if (!eMembro) {
            return res.status(403).json({
                error: "Acesso negado. Não pertence a esta comunidade."
            });
        }
    try {
        const { nome, descricao, regras, comunidadePaiId} = req.body;
        const newSubComunidade = await subcomunidade_service.createSubComunidade(nome, descricao, regras, comunidadePaiId);
        const novoCriador = await criador_service.adicionarCriador(req.user.id,undefined, newSubComunidade.id);
        const novoMembro = await membro_service.joinUtilizadorToComunidade(req.user.id, newSubComunidade.id, "subcomunidade")
        res.status(201).json(newSubComunidade);
    } catch (error) {
        console.log(error.message)
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar uma sub-comunidade
export const atualizarSubComunidadeController = async (req: Request, res: Response) => {
    const result = Number(req.params.id);
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const moderadores = await moderador_service.listarModeradoresDaSubComunidade(result)
    const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

    if (!isModerator) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar a sub-comunidade se for moderador da mesma" });
    }
    try{
        const id = Number(req.params.id)
        const { nome, descricao, regras} = req.body;
        const comunidade_atualizada = await subcomunidade_service.updateSubComunidade(id, nome, descricao, regras)
        res.status(201).json(comunidade_atualizada)
    } catch(error){
        res.status(400).json({ error: "Invalid data" });
    }
}

//Função que chama o serviço para eliminar uma sub comunidade
export const eliminarSubComunidadeController = async (req: Request, res: Response) => {
    const result = Number(req.params.id);
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const moderadores = await moderador_service.listarModeradoresDaComunidade(result)
    console.log(moderadores)
    const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

    if (!isModerator) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode remover a sub-comunidade se for moderador da mesma" });
    }
    try{
        const id = Number(req.params.id);
        const subcomunidade_eliminada = await subcomunidade_service.deleteSubComunidade(id);
        const moderador = await moderador_service.findModeradorById(req.user.id)
        console.log(moderador)
        const moderador_eliminado = await moderador_service.removerModerador(moderador.id)
        res.status(200).json(subcomunidade_eliminada);
    } catch(error){
        res.status(404).json({ error: "Sub-Comunidade não encontrada" });
    }
}

//Função que chama o serviço de encontrar todas as subcomunidades de uma comunidade
export const getSubComunidadesByComunidadesController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id);
        const subcomunidades = await subcomunidade_service.findAllSubComunidadesByComunidade(id);
        res.status(200).json(subcomunidades);
    } catch(error){
        res.status(404).json({ error: "Comunidade pai não encontrada"})
    }
}


export const getModeradoresSubController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const eMembro = await membro_service.findMembroSub(req.user.id, Number(req.params.id));

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence a esta comunidade."
           });
       }
    try {
        const parametros = Number(req.params.id);
        const mods = await moderador_service.listarModeradoresDaSubComunidade(parametros);
        res.json(mods);
    } catch (error) {
        res.status(400).json({ error: "Erro ao listar." });
    }
};

//Função que chama o serviço de ver os membros de uma subcomunidade
export const getMembrosFromSubComunidadeController = async(req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    try{
        const id = Number(req.params.id);
        const membros = await membro_service.listAllComunitidadesMembros(id, "subcomunidade");
        res.status(200).json(membros);
    }
    catch(error){
        res.status(404).json({ error: "SubComunidade não encontrada"});
    }
}