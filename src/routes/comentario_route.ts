import { Router } from 'express';
import { getComentariosByUserController, getComentarioByIdController, getComentariosByPublicacaoController ,getComentarioController, createComentarioController, atualizarComentarioController, eliminarComentarioController }from '../controllers/comentario_controller.js';

const router = Router();

router.get('/publicacao/:publicacaoId', getComentariosByPublicacaoController);
router.get('/utilizador/:utilizadorId', getComentariosByUserController);
router.get('/', getComentarioController); //Rota GET para ir buscar todas os comentários
router.post('/', createComentarioController); //Rota POST para criar um comentário
router.put('/:id', atualizarComentarioController); //Rota PUT para atualizar um comentário
router.delete('/:id', eliminarComentarioController); //Rota DELETE para eliminar um comentário
router.get('/:id', getComentarioByIdController);
export default router;