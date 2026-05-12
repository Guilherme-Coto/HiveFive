import { Router } from 'express';
import {
    getAllVotacoesController,
    getVotacaoByIdController,
    updateVotacaoController,
    deleteVotacaoController,
    createVotacaoController,
} from '../controllers/votacao_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

// GET com query params: ?tipo=comunidade&estado=ativa
router.get('/', getAllVotacoesController);
router.get('/:id', getVotacaoByIdController);
router.post('/',authGuard, createVotacaoController);
router.put('/:id', updateVotacaoController);
router.delete('/:id', deleteVotacaoController);

export default router;