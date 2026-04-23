import { Router } from 'express';
import { getSalvosByUserController, getComentariosByUserController,getUsers, getOneUSer, getPublicacoesByUserController,createUserController, atualizarUserController, eliminarUserController, loginUserController } from '../controllers/utilizador_controller.js';
const router = Router();
router.get('/', getUsers);
router.get('/:id', getOneUSer);
router.get('/:id/publicacao', getPublicacoesByUserController); // publicações de user
router.get('/:id/comentario', getComentariosByUserController);
router.get('/:id/salvo', getSalvosByUserController); // salvos de user
router.post('/', createUserController);
router.post('/login', loginUserController)
router.put('/:id', atualizarUserController);
router.delete('/:id', eliminarUserController)

export default router;
