import { Router } from 'express';
import { getDenunciasController, getDenunciasPendentesController, createDenunciaController, resolverDenunciaController, eliminarDenunciaController } from '../controllers/denuncia_controller.js';

const router = Router();

router.get('/', getDenunciasController);
router.get('/pendentes', getDenunciasPendentesController);
router.post('/', createDenunciaController);
router.put('/:id/resolver', resolverDenunciaController);
router.delete('/:id', eliminarDenunciaController);

export default router;