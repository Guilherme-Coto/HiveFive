import { Router } from 'express';

import { getSubComunidadesController, createSubComunidadeController, atualizarSubComunidadeController, eliminarSubComunidadeController, getSubComunidadesByComunidadesController, getModeradoresSubController } from '../controllers/subcomunidade_controller.js';
import { getMembrosFromSubComunidadeController, joinUtilizadorToSubComunidadeController} from '../controllers/membro_controller.js';

import { authGuard } from '../middlewares/authGuard.js';


const router = Router();

router.get('/', authGuard, getSubComunidadesController); //Rota GET para ir buscar todas as sub-comunidades
router.post('/', authGuard, createSubComunidadeController); //Rota POST para criar uma sub-comunidade
router.put('/:id', authGuard, atualizarSubComunidadeController); //Rota PUT para atualizar uma sub-comunidade
router.delete('/:id',authGuard, eliminarSubComunidadeController); //Rota DELETE para eliminar uma sub-comunidade
router.get('/:id/moderadores', authGuard, getModeradoresSubController);

router.get('/:id/comunidade', getSubComunidadesByComunidadesController); //Rota GET para ir buscar todas as sub-comunidades da comunidade

//Rotas para os membros
router.get('/:id/subcomunidade', getMembrosFromSubComunidadeController); //Rota GET que retorna os membros de uma subcomunidade
router.post('/subcomunidade', authGuard, joinUtilizadorToSubComunidadeController) //Rota POST que adiciona um membro a uma subcomunidade

export default router;