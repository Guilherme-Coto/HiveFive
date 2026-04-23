import { Router } from 'express';
import { getPublicacaoByIdController, getComentariosByPublicacaoController ,getPublicacaoController, createPublicacaoController, atualizarPublicacaoController, eliminarPublicacaoController }from '../controllers/publicacao_controller.js';

const router = Router();

router.get('/', getPublicacaoController); //Rota GET para ir buscar todas as publicações
router.post('/', createPublicacaoController); //Rota POST para criar uma publicação
router.get('/:id', getPublicacaoByIdController); // uma publicação
router.get('/:id/comentario', getComentariosByPublicacaoController);
router.put('/:id', atualizarPublicacaoController); //Rota PUT para atualizar uma publicação
router.delete('/:id', eliminarPublicacaoController); //Rota DELETE para eliminar uma publicação

export default router;