import { Router } from 'express';
import { createCriadorController, getTodosCriadorController, deleteCriadorController, getCriadorController } from '../controllers/criador_controller.js';

const router = Router();

router.post('/', createCriadorController);
router.get('/', getTodosCriadorController);
router.delete('/:id', deleteCriadorController);
router.get('/:id_comunidade', getCriadorController);

export default router;