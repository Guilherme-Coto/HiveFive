import { Router } from 'express';

import { getComunidadesController, createComunidadeController, getPublicacaoComunidadeIdController ,atualizarComunidadeController, eliminarComunidadeController, atualizarCriadorComunidadeController,getComuncidadesByIdController, geraDescricaoController, getModeradoresComController, getMembrosFromComunidadeController, getSubComunidadesByComunidadesController } from '../controllers/comunidade_controller.js';
import { joinUtilizadorToComunidadeController, unjoinUtilizadorToComunidadeController} from '../controllers/membro_controller.js';

import { authGuard } from '../middlewares/authGuard.js';

const router = Router();

router.get('/', getComunidadesController); //Rota GET para ir buscar todas as comunidades
router.get('/:id', getComuncidadesByIdController); //Rota GET para ir buscar todas as comunidades
router.get('/:id/publicacao', getPublicacaoComunidadeIdController); //Rota GET para ir buscar todas as publicações de determinada comunidade
router.get('/:id/moderadores',authGuard, getModeradoresComController);
router.post('/', authGuard, createComunidadeController); //Rota POST para criar uma comunidade
router.put('/:id', authGuard, atualizarComunidadeController); //Rota PUT para atualizar uma comunidade
router.delete('/:id',authGuard, eliminarComunidadeController) //Rota DELETE para atualizar uma comunidade
router.put('/:id/criador',authGuard, atualizarCriadorComunidadeController)
router.get('/:id/descricao', geraDescricaoController);
router.get('/:id/subcomunidade', getSubComunidadesByComunidadesController); //Rota GET para ir buscar todas as sub-comunidades da comunidade

//router.get('/:nome', getComunidadeByNomeController) //Rota GET para pesquisar comunidades por nome

router.post('/:id/membro', authGuard, joinUtilizadorToComunidadeController) //Rota POST que adiciona um membro a uma comunidade
router.delete('/:id/membro', authGuard, unjoinUtilizadorToComunidadeController) //Rota DELETE que remove um membro de uma comunidade

//Rotas relacionadas com membros
router.get('/:id/membro',authGuard, getMembrosFromComunidadeController); //Rota GET que retorna os membros de uma comunidade

export default router;