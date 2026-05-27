import { Router } from 'express';
import { getComentarioByIdController, getComentarioController, createComentarioController, atualizarComentarioController, eliminarComentarioController }from '../controllers/comentario_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

router.get('/',authGuard, getComentarioController); //Rota GET para ir buscar todas os comentários
router.post('/',authGuard, createComentarioController); //Rota POST para criar um comentário
router.put('/:id', authGuard, atualizarComentarioController); //Rota PUT para atualizar um comentário
router.delete('/:id',authGuard, eliminarComentarioController); //Rota DELETE para eliminar um comentário
router.get('/:id', authGuard, getComentarioByIdController);

export default router;