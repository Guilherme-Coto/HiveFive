import { Router } from 'express';

import { joinUtilizadorToComunidadeController, joinUtilizadorToSubComunidadeController } from '../controllers/membro_controller.js';

const router = Router();

router.post('/comunidade', joinUtilizadorToComunidadeController) //Rota POST que adiciona um membro a uma comunidade
router.post('/subcomunidade',joinUtilizadorToSubComunidadeController) //Rota POST que adiciona um membro a uma subcomunidade

export default router;