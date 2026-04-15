import { Router } from 'express';
import { getPublicacaoByIdController, getPublicacoesByUserController, getPublicacaoController, createPublicacaoController, atualizarPublicacaoController, eliminarPublicacaoController, getPublicacaoComunidadeIdController }from '../controllers/publicacao_controller.js';

const router = Router();

router.get('/', getPublicacaoController); //Rota GET para ir buscar todas as publicações
router.post('/', createPublicacaoController); //Rota POST para criar uma publicação
router.get('/utilizador/:utilizadorId', getPublicacoesByUserController); // publicações de user
router.get('/comunidade/:id', getPublicacaoComunidadeIdController); //Rota GET para ir buscar todas as publicações de determinada comunidade
router.get('/:id', getPublicacaoByIdController); // uma publicação
router.put('/:id', atualizarPublicacaoController); //Rota PUT para atualizar uma publicação
router.delete('/:id', eliminarPublicacaoController); //Rota DELETE para eliminar uma publicação

export default router;