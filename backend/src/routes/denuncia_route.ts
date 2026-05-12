import { Router } from 'express';
import {
    getAllDenunciasController,
    getDenunciaByIdController,
    createDenunciaController,
    updateDenunciaController,
    deleteDenunciaController
} from '../controllers/denuncia_controller.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();

// GET com query params: ?alvo_tipo=publicacao&estado=aberto&denunciante_id=1
router.get('/', authGuard, getAllDenunciasController);
router.get('/:id', authGuard, getDenunciaByIdController);
router.post('/',authGuard, createDenunciaController);
router.put('/:id',authGuard, updateDenunciaController);
router.delete('/:id',authGuard, deleteDenunciaController);

export default router;