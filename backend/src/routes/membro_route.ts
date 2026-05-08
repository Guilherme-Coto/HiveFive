import { Router } from 'express';

import { joinUtilizadorToComunidadeController, joinUtilizadorToSubComunidadeController, getMembrosFromComunidadeController, getMembrosFromSubComunidadeController} from '../controllers/membro_controller.js';

import { authGuard } from '../middlewares/authGuard.js';

const router = Router();


export default router;