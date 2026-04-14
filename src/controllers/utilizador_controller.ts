import { type Request, type Response } from 'express';
import * as userService from '../services/utilizador_service.js';

export const getUsers = async (req: Request, res: Response) => {
    const users = await userService.findAllUsers();
    res.json(users);
};

export const getOneUSer = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const user = await userService.findOneUser(id)
        res.status(200).json(user)
    } catch(error){
        res.status(404).json({ error: "Id não encontrado" });
    }
}

export const createUserController = async (req: Request, res: Response) => {
    try {
        const { nome, email, password, avatar } = req.body;
        console.log(nome)
        const newUser = await userService.createUser(nome, email, password, avatar);
    res.status(201).json(newUser);
    } catch (error) {
        console.log(error.message)
        res.status(400).json({ error: "Invalid data or email already exists" });
    }
};


export const atualizarUserController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const { nome, email, password, avatar} = req.body;
        const user_atulizado = await userService.updateUser(id, {nome, email, password, avatar})

        res.status(200).json(user_atulizado)
    } catch(error){
        res.status(400).json({ error: "Invalid data" });
    }
}

//Função que chama o serviço para eliminar uma comunidade
export const eliminarUserController = async (req: Request, res: Response) => {
    try{
        const id = Number(req.params.id)
        const user_eliminado = await userService.deleteUser(id)

        res.status(200).json(user_eliminado)
    } catch(error){
        res.status(404).json({ error: "Utilizador não encontrado" });
    }
}

export const loginUserController = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const login = await userService.loginUser(email, password);
        res.status(201).json(login);
    } catch (error) {
        res.status(400).json({ error: "Invalid data" });
    }
};

