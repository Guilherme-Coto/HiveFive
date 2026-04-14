import { Router } from 'express';
import { getUsers, getOneUSer, createUserController, atualizarUserController, eliminarUserController, loginUserController } from '../controllers/utilizador_controller.js';
const router = Router();
router.get('/', getUsers);
router.get('/:id', getOneUSer);
router.post('/', createUserController);
router.post('/login', loginUserController)
router.put('/:id', atualizarUserController);
router.delete('/:id', eliminarUserController)

export default router;
