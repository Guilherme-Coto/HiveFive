import { Router } from 'express';
import { getUsers, createUserController, createFavoritos } from '../controllers/utilizador_controller.js';
const router = Router();
router.get('/', getUsers);
router.post('/', createUserController);
export default router;
