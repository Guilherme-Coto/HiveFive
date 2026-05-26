import { Router } from 'express';

import { getSubComunidadesController, createSubComunidadeController, atualizarSubComunidadeController, eliminarSubComunidadeController, getModeradoresSubController, getMembrosFromSubComunidadeController,getSubComunidadeByIdController, getEventosFromSubComunidadesController} from '../controllers/subcomunidade_controller.js';
import { joinUtilizadorToSubComunidadeController, unjoinUtilizadorToSubComunidadeController} from '../controllers/membro_controller.js';

import { authGuard } from '../middlewares/authGuard.js';


const router = Router();

router.get('/', authGuard, getSubComunidadesController); //Rota GET para ir buscar todas as sub-comunidades
router.get('/:id', authGuard, getSubComunidadeByIdController); //Rota GET para ir buscar uma sub-comunidade
router.post('/', authGuard, createSubComunidadeController); //Rota POST para criar uma sub-comunidade
router.put('/:id', authGuard, atualizarSubComunidadeController); //Rota PUT para atualizar uma sub-comunidade
router.delete('/:id',authGuard, eliminarSubComunidadeController); //Rota DELETE para eliminar uma sub-comunidade
router.get('/:id/moderadores', authGuard, getModeradoresSubController);

//Rotas para os membros
router.get('/:id/membro',authGuard, getMembrosFromSubComunidadeController); //Rota GET que retorna os membros de uma subcomunidade
router.post('/:id/membro', authGuard, joinUtilizadorToSubComunidadeController) //Rota POST que adiciona um membro a uma subcomunidade
router.delete('/:id/membro',authGuard, unjoinUtilizadorToSubComunidadeController)

router.get('/:id/evento', authGuard, getEventosFromSubComunidadesController);

export default router;