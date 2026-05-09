import { Router } from 'express';
import {
    getAllNotificacoesController,
    getNotificacaoByIdController,
    createNotificacaoController,
    updateNotificacaoController,
    deleteNotificacaoController
} from '../controllers/notificacao_controller.js';

import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

// GET com query params: ?utilizador_id=1&lida=true
router.get('/', authGuard, getAllNotificacoesController);
router.get('/:id',authGuard, getNotificacaoByIdController);
router.post('/', createNotificacaoController);
router.put('/:id', authGuard, updateNotificacaoController);
router.delete('/:id',authGuard, deleteNotificacaoController);

export default router;