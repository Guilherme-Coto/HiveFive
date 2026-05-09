import { Router } from 'express';
import {
    getAllNotificacoesController,
    getNotificacaoByIdController,
    createNotificacaoController,
    updateNotificacaoController,
    deleteNotificacaoController
} from '../controllers/notificacao_controller.js';

const router = Router();

// GET com query params: ?utilizador_id=1&lida=true
router.get('/', getAllNotificacoesController);
router.get('/:id', getNotificacaoByIdController);
router.post('/', createNotificacaoController);
router.put('/:id', updateNotificacaoController);
router.delete('/:id', deleteNotificacaoController);

export default router;