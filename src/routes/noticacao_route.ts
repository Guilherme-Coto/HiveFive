import { Router } from 'express';
import { getNotificacoesController, createNotificacaoController, marcarLidaNotificacaoController, eliminarNotificacaoController } from '../controllers/notificacao_controller.js';

const router = Router();

router.get('/:utilizador_id', getNotificacoesController);
router.post('/', createNotificacaoController);
router.put('/:id/lida', marcarLidaNotificacaoController);
router.delete('/:id', eliminarNotificacaoController);

export default router;