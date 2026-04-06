import { Router } from 'express';
import { getComunidades, createComunidade}from '../controllers/comunidade_controller.js';

const router = Router();

router.get('/', getComunidades); //Rota GET para ir buscar todas as comunidades
router.post('/', createComunidade); //Rota POST para criar uma comunidade

export default router;