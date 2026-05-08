import { Router } from 'express';
import {
    getAllVotacoesController,
    getVotacaoByIdController,
    updateVotacaoController,
    deleteVotacaoController,
    votarController,
    createVotacaoController,
} from '../controllers/votacao_controller.js';

const router = Router();

// GET com query params: ?tipo=comunidade&estado=ativa
router.get('/', getAllVotacoesController);
router.get('/:id', getVotacaoByIdController);
router.post('/:id', votarController);
router.delete('/', createVotacaoController);
router.put('/:id', updateVotacaoController);
router.delete('/:id', deleteVotacaoController);

export default router;