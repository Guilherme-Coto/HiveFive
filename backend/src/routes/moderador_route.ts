import { Router } from 'express';
import { createModeradorController, deleteModeradorController, getModeradoresController } from '../controllers/moderador_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

router.post('/', authGuard, createModeradorController);
router.delete('/:id', authGuard, deleteModeradorController);
router.get('/:id_comunidade', authGuard, getModeradoresController);

export default router;