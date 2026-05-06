import { Router } from 'express';
import {
    getAllDenunciasController,
    getDenunciaByIdController,
    getDenunciasByDenuncianteController,
    createDenunciaController,
    updateDenunciaController,
    deleteDenunciaController
} from '../controllers/denuncia_controller.js';

const router = Router();

// GET com query params: ?alvo_tipo=publicacao&estado=aberto&denunciante_id=1
router.get('/', getAllDenunciasController);
router.get('/:id', getDenunciaByIdController);
router.get('/utilizador/:denunciante_id', getDenunciasByDenuncianteController); // compatibilidade
router.post('/', createDenunciaController);
router.put('/:id', updateDenunciaController);
router.delete('/:id', deleteDenunciaController);

export default router;