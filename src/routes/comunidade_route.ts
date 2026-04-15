import { Router } from 'express';

import { getComunidadesController, createComunidadeController, atualizarComunidadeController, eliminarComunidadeController, getComunidadesByTopicoController, atualizarCriadorComunidadeController, getComunidadesByUtilizadorController, getComunidadeByNomeController,getComuncidadesByIdController } from '../controllers/comunidade_controller.js';

const router = Router();

router.get('/', getComunidadesController); //Rota GET para ir buscar todas as comunidades
router.get('/:id', getComuncidadesByIdController); //Rota GET para ir buscar todas as comunidades
router.post('/', createComunidadeController); //Rota POST para criar uma comunidade
router.put('/:id', atualizarComunidadeController); //Rota PUT para atualizar uma comunidade
router.delete('/:id', eliminarComunidadeController) //Rota DELETE para atualizar uma comunidade
router.put('/:id/:id_utilizador', atualizarCriadorComunidadeController)

router.get('/topico/:id', getComunidadesByTopicoController) //Rota GET para ir buscar as comunidades por tópico
router.get('/utilizador/:id_utilizador', getComunidadesByUtilizadorController) //Rota GET para ir buscar as comunidades de um utilizador
router.get('/:nome', getComunidadeByNomeController) //Rota GET para pesquisar comunidades por nome

export default router;