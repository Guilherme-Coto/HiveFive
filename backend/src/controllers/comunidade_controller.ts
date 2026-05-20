import { type Request, type Response } from 'express';
import * as comunidade_service from '../services/comunidade_service.js';
import * as subcomunidade_service from '../services/subcomunidade_service.js';
import * as membro_service from '../services/membro_service.js';
import * as moderador_service from '../services/moderador_service.js';
import * as criador_service from '../services/criador_service.js';
import { comunidadeCreateSchema, comunidadeID, utilizadorID, idParamSchema, comunidadeUpdateSchema, comunidadeNameSchema } from '../schemas/comunidade_schema.js';

import * as gemini_service from '../services/llm/gemini_service.js';

//Função que chama o serviço de ir buscar todas as comunidades
export const getComunidadesController = async (req: Request, res: Response) => {
    try {
        const { nome } = req.query; //vai buscar os parâmetros

        const comunidades = await comunidade_service.findAllComunidades(nome as string);
        
        res.status(200).json(comunidades);
    } catch (error) {
        res.status(500).json({ message: "Erro ao procurar comunidades" });
    }
};

//Função que chama o serviço de ir buscar uma comunidade por id
export const getComunidadesByIdController = async(req: Request, res: Response) => {
    const result = comunidadeID.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(
            (issue) => `${issue.path}: ${issue.message}`,),
        });
    }

    const comunidade = await comunidade_service.findComunidadesById(result.data.id);

    if (!comunidade) {
        return res.status(404).json({ error: "Comunidade não encontrada" });
    }

    res.status(200).json(comunidade);
}

//Função que chama o serviço de ir buscar todas as publicações de determinada comunidade
export const getPublicacaoComunidadeIdController = async (req: Request, res: Response) => {
    const result = idParamSchema.safeParse(req.params);

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(
            (issue) => `${issue.path}: ${issue.message}`,),
        });
    }

    const publicacao = await comunidade_service.findAllPublicacoesComunidadeId(result.data.id);

    res.status(200).json(publicacao);
};

//Função que chama o serviço para criar uma comunidade
export const createComunidadeController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const result = comunidadeCreateSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const newComunidade = await comunidade_service.createComunidade(
            result.data.nome,
            result.data.descricao,
            result.data.regras,
            result.data.topicoId
        );

        await criador_service.adicionarCriador(req.user.id, newComunidade.id);
        await membro_service.joinUtilizadorToComunidade(req.user.id, newComunidade.id, "comunidade");

        res.status(201).json(newComunidade);

    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

//Função que chama o serviço para atualizar uma comunidade
export const atualizarComunidadeController = async (req: Request, res: Response) => {
    const result = comunidadeID.safeParse(req.params);

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    if (!result.success) {
        return res.status(400).json({
            errors: result.error.issues.map(
            (issue) => `${issue.path}: ${issue.message}`,),
        });
    }

    const moderadores = await moderador_service.listarModeradoresDaComunidade(result.data.id);
    const isModerator = moderadores.some(mod => mod.id_utilizador === req.user.id);

    if (!isModerator) {
        return res.status(403).json({
            error: "Acesso negado. Apenas pode atualizar a comunidade se for moderador da mesma"
        });
    }

    try {
        const parsedBody = comunidadeUpdateSchema.safeParse(req.body);

        if (!parsedBody.success) {
            return res.status(422).json({
                errors: parsedBody.error.issues.map(
                    (issue) => `${issue.path}: ${issue.message}`
                ),
            });
        }

        const { nome, descricao, regras } = parsedBody.data;

        const comunidade_atualizada =
            await comunidade_service.updateComunidade(
                result.data.id,
                nome,
                descricao,
                regras
            );

        res.status(200).json(comunidade_atualizada);

    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
}

//Função que chama o serviço para atualizar criador da comunidade
export const atualizarCriadorComunidadeController = async (req: Request, res: Response) => {

    const parsedUser = utilizadorID.safeParse({
        id_utilizador: req.body.id_utilizador
    });

    if (!parsedUser.success) {
        return res.status(400).json({
            errors: parsedUser.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`
            ),
        });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const requestedId = parsedUser.data.id_utilizador;

    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar o seu próprio perfil." });
    }

    const eMembro = await membro_service.findMembroCom(req.user.id, Number(req.params.id));

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence a esta comunidade."
        });
    }

    try {
        const id = Number(req.params.id);
        const id_utilizador = parsedUser.data.id_utilizador;

        const criador_comunidade_atualizada =
            await comunidade_service.updateCriadorComunidade(id, id_utilizador);

        res.status(200).json(criador_comunidade_atualizada);

    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
}

//Função que chama o serviço para eliminar uma comunidade
export const eliminarComunidadeController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const result = comunidadeID.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const comunidade_eliminado =
            await comunidade_service.deleteComunidade(result.data.id);

        res.status(200).json(comunidade_eliminado);

    } catch (error) {
        res.status(404).json({ error: "Comunidade não encontrado" });
    }
}


//Função que chama o serviço para encontrar as comunidades que um utilizador pertence
export const getComunidadesByUtilizadorController = async(req: Request, res: Response) => {
    try {
        const result = utilizadorID.safeParse(req.params);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const comunidades =
            await comunidade_service.findComunidadesByUtilizador(result.data.id_utilizador);

        res.status(200).json(comunidades);

    } catch (error) {
        res.status(404).json({ error: "Utilizador não encontrado" });
    }
}

// GET subcomunidades por comunidade
export const getSubComunidadesByComunidadesController = async (req: Request, res: Response) => {
    try {
        const parsed = comunidadeID.safeParse(req.params);

        if (!parsed.success) {
        return res.status(400).json({
            error: "ID inválido",
            details: parsed.error.issues
        });
        }

        const id = parsed.data.id;

        const subcomunidades =
            await subcomunidade_service.findAllSubComunidadesByComunidade(id);

        return res.status(200).json(subcomunidades);

    } catch {
        return res.status(404).json({ error: "Comunidade pai não encontrada" });
    }
};



//Função que gera uma descrição gerada por LLM sobre a comunidade
export const geraDescricaoController = async(req: Request, res: Response) => {
    try {
        const result = comunidadeNameSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }

        const descricao = await gemini_service.gerarDescricao(result.data.nome);

        res.status(200).json({ descricao });

    } catch (error) {
        res.status(400).json({ error: "Erro de request" });
    }
}


export const getModeradoresComController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const parsedId = comunidadeID.safeParse(req.params);

    if (!parsedId.success) {
        return res.status(400).json({
            errors: parsedId.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`
            ),
        });
    }

    const eMembro = await membro_service.findMembroCom(
        req.user.id,
        parsedId.data.id
    );

    if (!eMembro) {
        return res.status(403).json({
            error: "Acesso negado. Não pertence a esta comunidade."
        });
    }

    try {
        const parametros = parsedId.data.id;
        const mods = await moderador_service.listarModeradoresDaComunidade(parametros);
        res.json(mods);
    } catch (error) {
        res.status(400).json({ error: "Erro ao listar." });
    }
};

//Função que chama o serviço de ver os membros de uma comunidade 
export const getMembrosFromComunidadeController = async(req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    try {
        const parsedId = comunidadeID.safeParse(req.params);

        if (!parsedId.success) {
            return res.status(400).json({
                errors: parsedId.error.issues.map(
                    (issue) => `${issue.path}: ${issue.message}`
                ),
            });
        }

        const id = parsedId.data.id;
        const membros = await membro_service.listAllComunitidadesMembros(id, "comunidade");
        res.status(200).json(membros);
    } catch (error) {
        res.status(404).json({ error: "Comunidade não encontrada" });
    }
}



/*Função que chama o serviço para encontrar as comunidades com dado nome
export const getComunidadeByNomeController = async(req: Request, res: Response) => {
    try{
        const result = nomeValido.safeParse(req.params.nome);
        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues.map(
                (issue) => `${issue.path}: ${issue.message}`,),
            });
        }
        const comunidades = await comunidade_service.getComunidadeByNome(result.data.nome)

        res.status(200).json(comunidades)
    }
    catch(error){
        res.status(400).json({ error: "Nome inválido."})
    }
}
*/