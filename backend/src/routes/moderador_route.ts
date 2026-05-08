import { Router } from 'express';
import { createModeradorController, deleteModeradorController } from '../controllers/moderador_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

router.post('/', authGuard, createModeradorController);
router.delete('/:id', authGuard, deleteModeradorController);

export default router;