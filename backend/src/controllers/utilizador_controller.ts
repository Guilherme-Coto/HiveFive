import { type Request, type Response } from 'express';
import * as userService from '../services/utilizador_service.js';
import * as comunidade_service from '../services/comunidade_service.js';
import * as subcomunidade_service from '../services/subcomunidade_service.js';
import {userCreateSchema, userIdSchema, loginUserSchema } from '../schemas/utilizador_schema.js';
import * as produto_service from '../services/produto_service.js';
import * as notificacao_service from '../services/notificacao_service.js';
import * as denuncia_service from '../services/denuncia_service.js';
import * as votacao_service from '../services/votacao_service.js';
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { produtoFavoritoSchema } from '../schemas/produto_schema.js';


const JWT_SECRET = process.env.JWT_SECRET || "chave_super_secreta_aw";

export const getUsers = async (req: Request, res: Response) => {
    const users = await userService.findAllUsers();
    res.json(users);
};

export const getOneUSer = async (req: Request, res: Response) => {
    const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(result.data.id as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode consultar o seu próprio perfil." });
    }

    try{
        const user = await userService.findOneUser(requestedId)
        if (!user) return res.status(404).json({ error: "Utilizador não encontrado." });
        res.status(200).json(user)
    }catch(error){
        res.status(500).json({ error: "Erro interno do servidor." });
    }
}

export const createUserController = async (req: Request, res: Response) => {
    try {
        const result = userCreateSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({errors: result.error.issues.map((issue) => `${issue.path}: ${issue.message}`,),});
        }
        const avatarPath = req.file ? `/uploads/${req.file.filename}` : null;
        const newUser = await userService.createUser(result.data.nome, result.data.email, result.data.password, avatarPath);
        res.status(201).json(newUser);
    } catch (error) {
        res.status(400).json({ error: "Invalid data or email already exists" });
    }
};


export const atualizarUserController = async (req: Request, res: Response) => {
    const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(result.data.id as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode atualizar o seu próprio perfil." });
    }
    try{
        const parametros = userIdSchema.safeParse(req.params);
        if (!parametros.success) {
            return res.status(400).json({ errors: parametros.error.issues.map(i => i.message) });
        }
        const body = req.body;
        const user_atulizado = await userService.updateUser(parametros.data.id, body);
        res.status(200).json(user_atulizado)
    } catch(error){
        res.status(400).json({ error: "Invalid data" });
    }
}


//Função que chama o serviço para eliminar uma comunidade
export const eliminarUserController = async (req: Request, res: Response) => {
    const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const id = Number(result.data.id);

    if (req.user.id !== id) {
        return res.status(403).json({ error: "Acesso negado." });
    }

    try {
        const user_eliminado = await userService.deleteUser(id);
        return res.status(200).json(user_eliminado);
    } catch {
        return res.status(404).json({ error: "Utilizador não encontrado" });
    }
};



export const loginUserController = async (req: Request, res: Response) => {
    try {
        const body = loginUserSchema.safeParse(req.body);
        if (!body.success) {
            return res.status(400).json({errors: body.error.issues.map((issue) => `${issue.path}: ${issue.message}`,),});
        }
        const user = await userService.findUserByEmail(body.data.email);
        if (!user || !(await bcrypt.compare(body.data.password, user.password))) {
            return res.status(401).json({ error: "Credenciais inválidas" });
        }
        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "24h" });
        const login = await userService.loginUser(body.data.email, body.data.password);
        res.status(201).json({
            user: login,
            token: token
        });
    } catch (error) {
        console.log(error.message)
        res.status(400).json({ error: "Invalid data" });
    }
}



//Função que chama o serviço de ir buscar todas as publicações de um utilizador
export const getPublicacoesByUserController = async (req: Request, res: Response) => {
  const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
  const comentarios = await userService.findPublicacoesByUser(result.data.id);

  res.json(comentarios);
};

export const getComentariosByUserController = async (req: Request, res: Response) => {
  const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
  if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
  const requestedId = parseInt(result.data.id as string);
  if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode ver os seus próprios comentários." });
    }
  const comentarios = await userService.findComentariosByUser(result.data.id);

  res.json(comentarios);
};

export const getSalvosByUserController = async (req: Request, res: Response) => {
    const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const id = Number(result.data.id);

    if (req.user.id !== id) {
        return res.status(403).json({ error: "Acesso negado." });
    }

    const salvos = await userService.findSalvosByUser(id);
    return res.json(salvos);
};

// Função que retorna os produtos que um utilizador segue
export const getProdutosSeguidosByUserController = async (req: Request, res: Response) => {

    const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    
    const utilizador_id = result.data.id;

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(utilizador_id as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode ver os seus próprios produtos." });
    }
    
    try {
        const produtos = await produto_service.findProdutosByUtilizador(utilizador_id);
        res.json(produtos);
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar produtos seguidos" });
    }
};

// Função que retorna as notificações de um utilizador
export const getNotificacoesByUserController = async (req: Request, res: Response) => {
    const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    
    const utilizador_id = result.data.id;

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(utilizador_id as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode ver as suas próprias notificações." });
    }

    try {
        const notificacoes = await notificacao_service.findNotificacoesByUtilizador(utilizador_id);
        res.json(notificacoes);
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar notificações" });
    }
};

// Função que retorna as denúncias feitas por um utilizador
export const getDenunciasByUserController = async (req: Request, res: Response) => {
    const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    
    const utilizador_id = result.data.id;

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(utilizador_id as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode ver as suas próprias denuncias." });
    }

    try {
        const denuncias = await denuncia_service.findDenunciasByDenunciante(utilizador_id);
        res.json(denuncias);
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar denúncias" });
    }
};

//Função que retorna as comunidades de um utilizador
export const getComunidadesByUtilizadorController = async (req: Request, res: Response) => {

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }


    const result = userIdSchema.safeParse(req.params);
    
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }

    try {
        const comunidades = await comunidade_service.findComunidadesByUtilizador(result.data.id);
        return res.status(200).json(comunidades);
    }
    catch(error){
        return res.status(404).json({errors: "Utilizador não encontrado."})
    }
}

//Função que retorna as subcomunidades de um utilizador
export const getSubComunidadesByUtilizadorController = async (req: Request, res: Response) => {

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }


    const result = userIdSchema.safeParse(req.params);
    
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }

    try {
        const comunidades = await subcomunidade_service.findSubComunidadesByUtilizador(result.data.id);
        return res.status(200).json(comunidades);
    }
    catch(error){
        return res.status(404).json({errors: "Utilizador não encontrado."})
    }
}


// Adicionar produto aos favoritos

export const adicionarProdutoFavoritoController = async (req: Request, res: Response) => {
    // Buscar o ID do utilizador da URL
    const utilizador_id = parseInt(req.params.id);
    
    if (isNaN(utilizador_id)) {
        return res.status(400).json({ error: "ID do utilizador inválido" });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    if (req.user.id !== utilizador_id) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode adicionar aos seus próprios favoritos." });
    }

    // Buscar produto_id do body
    const { produto_id } = req.body;

    if (!produto_id || isNaN(produto_id)) {
        return res.status(400).json({ error: "produto_id é obrigatório e deve ser um número" });
    }

    try {
        const produto = await produto_service.adicionarSeguidor(produto_id, utilizador_id);
        if (!produto) {
            return res.status(404).json({ error: "Produto não encontrado" });
        }
        res.status(201).json({ message: "Produto adicionado aos favoritos", produto });
    } catch (error) {
        console.error("Erro ao adicionar favorito:", error);
        res.status(500).json({ error: "Erro ao adicionar favorito" });
    }
};

// Remover produto dos favoritos
export const removerProdutoFavoritoController = async (req: Request, res: Response) => {
    // Buscar o ID do utilizador da URL
    const utilizador_id = parseInt(req.params.id);
    
    if (isNaN(utilizador_id)) {
        return res.status(400).json({ error: "ID do utilizador inválido" });
    }

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    if (req.user.id !== utilizador_id) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode remover dos seus próprios favoritos." });
    }

    // Buscar produto_id do body
    const { produto_id } = req.body;

    if (!produto_id || isNaN(produto_id)) {
        return res.status(400).json({ error: "produto_id é obrigatório e deve ser um número" });
    }

    try {
        const produto = await produto_service.removerSeguidor(produto_id, utilizador_id);
        if (!produto) {
            return res.status(404).json({ error: "Produto não encontrado" });
        }
        res.status(200).json({ message: "Produto removido dos favoritos", produto });
    } catch (error) {
        console.error("Erro ao remover favorito:", error);
        res.status(500).json({ error: "Erro ao remover favorito" });
    }
};

// Função que retorna as votações em que um utilizador votou
export const getVotacoesByUserController = async (req: Request, res: Response) => {
    const result = userIdSchema.safeParse(req.params);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues.map(i => i.message) });
    }
    
    const utilizador_id = result.data.id;

    if (!req.user) {
        return res.status(401).json({ error: "Utilizador não autenticado." });
    }
    const requestedId = parseInt(utilizador_id as string);
    if (req.user.id !== requestedId) {
        return res.status(403).json({ error: "Acesso negado. Apenas pode ver as suas próprias votações." });
    }

    try {
        const votacoes = await votacao_service.findVotacoesByUtilizador(utilizador_id);
        res.json(votacoes);
    } catch (error) {
        console.error("Erro ao buscar votações do utilizador:", error);
        res.status(500).json({ error: "Erro ao buscar votações" });
    }
};