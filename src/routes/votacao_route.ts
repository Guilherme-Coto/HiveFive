import { Router } from 'express';
import { getVotacoesController, getVotacoesAtivasController, createVotacaoController, votarController, fecharVotacaoController, eliminarVotacaoController } from '../controllers/votacao_controller.js';

const router = Router();

router.get('/', getVotacoesController);
router.get('/ativas', getVotacoesAtivasController);
router.post('/', createVotacaoController);
router.post('/:id/votar', votarController);
router.put('/:id/fechar', fecharVotacaoController);
router.delete('/:id', eliminarVotacaoController);

export default router;