import { Router } from 'express';
import { loginUserController } from '../controllers/utilizador_controller.js';
const router = Router();
router.post('/', loginUserController);

export default router;