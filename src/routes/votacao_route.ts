import { Router } from 'express';
import {
    getAllVotacoesController,
    getVotacaoByIdController,
    updateVotacaoController,
    deleteVotacaoController,
    votarController,
    fecharVotacaoController,
    getVotacoesComunidadeController,
    getVotacoesComunidadeAtivasController,
    getVotacoesComunidadeTerminadasController,
    createVotacaoComunidadeController,
    getVotacoesModeradoresController,
    getVotacoesModeradoresAtivasController,
    getVotacoesModeradoresTerminadasController,
    createVotacaoModeradorController,
    getVotacoesEventosController,
    getVotacoesEventosAtivasController,
    getVotacoesEventosTerminadasController,
    createVotacaoEventoController
} from '../controllers/votacao_controller.js';

const router = Router();

router.get('/', getAllVotacoesController);
router.get('/comunidade', getVotacoesComunidadeController);
router.get('/comunidade/ativas', getVotacoesComunidadeAtivasController);
router.get('/comunidade/terminadas', getVotacoesComunidadeTerminadasController);
router.get('/moderador', getVotacoesModeradoresController);
router.get('/moderador/ativas', getVotacoesModeradoresAtivasController);
router.get('/moderador/terminadas', getVotacoesModeradoresTerminadasController);
router.get('/evento', getVotacoesEventosController);
router.get('/evento/ativas', getVotacoesEventosAtivasController);
router.get('/evento/terminadas', getVotacoesEventosTerminadasController);
router.get('/:id', getVotacaoByIdController);  // ← apenas UMA vez

router.post('/comunidade', createVotacaoComunidadeController);
router.post('/moderador', createVotacaoModeradorController);
router.post('/evento', createVotacaoEventoController);
router.post('/:id/votar', votarController);

router.put('/:id', updateVotacaoController);
router.put('/:id/fechar', fecharVotacaoController);

router.delete('/:id', deleteVotacaoController);

export default router;