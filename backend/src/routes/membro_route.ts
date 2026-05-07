import { Router } from 'express';

import { joinUtilizadorToComunidadeController, joinUtilizadorToSubComunidadeController, getMembrosFromComunidadeController, getMembrosFromSubComunidadeController} from '../controllers/membro_controller.js';

import { authGuard } from '../middlewares/authGuard.js';

const router = Router();

router.get('/:id/comunidade', getMembrosFromComunidadeController); //Rota GET que retorna os membros de uma comunidade
router.get('/:id/subcomunidade', getMembrosFromSubComunidadeController); //Rota GET que retorna os membros de uma subcomunidade

router.post('/comunidade', authGuard, joinUtilizadorToComunidadeController) //Rota POST que adiciona um membro a uma comunidade
router.post('/subcomunidade',authGuard, joinUtilizadorToSubComunidadeController) //Rota POST que adiciona um membro a uma subcomunidade

export default router;