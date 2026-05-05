import { Router } from 'express';
import {
    getAllDenunciasController,
    getDenunciaByIdController,
    getDenunciasByTipoUtilizadorController,
    getDenunciasByTipoComunidadeController,
    getDenunciasByTipoPublicacaoController,
    getDenunciasByTipoComentarioController,
    getDenunciasByDenuncianteController,
    createDenunciaController,
    updateDenunciaController,
    deleteDenunciaController
} from '../controllers/denuncia_controller.js';

const router = Router();

router.get('/', getAllDenunciasController);
router.get('/:id', getDenunciaByIdController);
router.get('/tipo/utilizador', getDenunciasByTipoUtilizadorController);
router.get('/tipo/comunidade', getDenunciasByTipoComunidadeController);
router.get('/tipo/publicacao', getDenunciasByTipoPublicacaoController);
router.get('/tipo/comentario', getDenunciasByTipoComentarioController);
router.get('/utilizador/:denunciante_id', getDenunciasByDenuncianteController);
router.post('/', createDenunciaController);
router.put('/:id', updateDenunciaController);
router.delete('/:id', deleteDenunciaController);

export default router;