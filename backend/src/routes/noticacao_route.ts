import { Router } from 'express';
import {
    getAllNotificacoesController,
    getNotificacaoByIdController,
    getNotificacoesByUtilizadorController,
    getNotificacoesLidasByUtilizadorController,
    getNotificacoesNaoLidasByUtilizadorController,
    createNotificacaoController,
    updateNotificacaoController,
    deleteNotificacaoController
} from '../controllers/notificacao_controller.js';

const router = Router();

router.get('/', getAllNotificacoesController);
router.get('/:id', getNotificacaoByIdController);
router.get('/utilizador/:id', getNotificacoesByUtilizadorController);
router.get('/utilizador/lidas/:id', getNotificacoesLidasByUtilizadorController);
router.get('/utilizador/naolidas/:id', getNotificacoesNaoLidasByUtilizadorController);
router.post('/', createNotificacaoController);
router.put('/:id', updateNotificacaoController);
router.delete('/:id', deleteNotificacaoController);

export default router;