import { Router } from 'express';
import {
    createVotacaoController,
    getAllVotacoesController,
    getVotacaoByIdController,
    updateVotacaoController,
    deleteVotacaoController,
} from '../controllers/votacao_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

// GET com query params: ?tipo=comunidade&estado=ativa
router.get('/', authGuard, getAllVotacoesController);
router.get('/:id',authGuard,  getVotacaoByIdController);
router.post('/',authGuard, createVotacaoController);
router.put('/:id', authGuard, updateVotacaoController);
router.delete('/:id', authGuard,deleteVotacaoController);

export default router;