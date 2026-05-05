import { Router } from 'express';
import {
    getAllVotacoesController,
    getVotacaoByIdController,
    updateVotacaoController,
    deleteVotacaoController,
    votarController,
    getVotacoesComunidadeController,
    getVotacoesModeradoresController,
    getVotacoesEventosController,
    createVotacaoComunidadeController,
    createVotacaoModeradorController,
    createVotacaoEventoController
} from '../controllers/votacao_controller.js';

const router = Router();

// GET com query params: ?tipo=comunidade&estado=ativa
router.get('/', getAllVotacoesController);
router.get('/:id', getVotacaoByIdController);
router.post('/:id', votarController);
router.put('/:id', updateVotacaoController);
router.delete('/:id', deleteVotacaoController);

// Rotas específicas
router.get('/comunidade', getVotacoesComunidadeController);
router.get('/moderador', getVotacoesModeradoresController);
router.get('/evento', getVotacoesEventosController);

// POSTs
router.post('/comunidade', createVotacaoComunidadeController);
router.post('/moderador', createVotacaoModeradorController);
router.post('/evento', createVotacaoEventoController);

export default router;