import { Router } from 'express';
import { createCriadorController, getTodosCriadorController, deleteCriadorController, getCriadorController } from '../controllers/criador_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

router.post('/', authGuard, createCriadorController);
router.get('/',authGuard, getTodosCriadorController);
router.delete('/:id', authGuard, deleteCriadorController);
router.get('/:id_comunidade', getCriadorController);

export default router;