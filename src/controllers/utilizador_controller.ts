import { type Request, type Response } from 'express';
import * as userService from '../services/utilizador_service.js';
export const getUsers = async (req: Request, res: Response) => {
    const users = await userService.findAllUsers();
    res.json(users);
};

export const createUserController = async (req: Request, res: Response) => {
    try {
        const { fullName, email, password, avatar } = req.body;
        const newUser = await userService.createUser(fullName, email, password, avatar);
    res.status(201).json(newUser);
    } catch (error) {
        res.status(400).json({ error: "Invalid data or email already exists" });
    }
};


