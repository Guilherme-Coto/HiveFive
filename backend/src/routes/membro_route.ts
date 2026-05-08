import { Router } from 'express';

import { joinUtilizadorToComunidadeController, joinUtilizadorToSubComunidadeController,unjoinUtilizadorToComunidadeController, unjoinUtilizadorToSubComunidadeController} from '../controllers/membro_controller.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();

router.post('/comunidade', authGuard, joinUtilizadorToComunidadeController) //Rota POST que adiciona um membro a uma comunidade
router.post('/subcomunidade', authGuard, joinUtilizadorToSubComunidadeController) //Rota POST que adiciona um membro a uma subcomunidade
router.delete('/comunidade', unjoinUtilizadorToComunidadeController) //Rota DELETE que remove um membro de uma comunidade
router.delete('/subcomunidade', unjoinUtilizadorToSubComunidadeController)

export default router;