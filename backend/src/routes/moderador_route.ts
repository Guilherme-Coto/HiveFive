import { Router } from 'express';
import { createModeradorController, deleteModeradorController, getModeradoresController } from '../controllers/moderador_controller.js';

const router = Router();

router.post('/', createModeradorController);
router.delete('/:id', deleteModeradorController);
router.get('/:id_comunidade', getModeradoresController);

export default router;