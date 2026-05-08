import { type Request, type Response } from 'express';
import * as userService from '../services/utilizador_service.js';
import * as comunidade_service from '../services/comunidade_service.js';
import {userCreateSchema, userIdSchema, loginUserSchema } from '../schemas/utilizador_schema.js';
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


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
        const newUser = await userService.createUser(result.data.nome, result.data.email, result.data.password, result.data.avatar);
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
    try{
        const parametros = userIdSchema.safeParse(req.params);
        if (!parametros.success) {
            return res.status(400).json({ errors: parametros.error.issues.map(i => i.message) });
        }
        const user_eliminado = await userService.deleteUser(parametros.data.id)

        res.status(200).json(user_eliminado)
    } catch(error){
        res.status(404).json({ error: "Utilizador não encontrado" });
    }
}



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
  const comentarios = await userService.findComentariosByUser(result.data.id);

  res.json(comentarios);
};

export const getSalvosByUserController = async (req: Request, res: Response) => {
  const utilizadorId = Number(req.params.id);

  if (isNaN(utilizadorId)) {
    return res.status(400).json({ error: "ID inválido" });
  }

  const salvos = await userService.findSalvosByUser(utilizadorId);

  res.json(salvos);
};


export const getComunidadesByUtilizadorController = async (req: Request, res: Response) => {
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