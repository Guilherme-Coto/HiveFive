import { Router } from 'express';

import { getComunidadesController, createComunidadeController, getPublicacaoComunidadeIdController ,atualizarComunidadeController, eliminarComunidadeController, atualizarCriadorComunidadeController, getComunidadesByUtilizadorController,getComuncidadesByIdController, geraDescricaoController } from '../controllers/comunidade_controller.js';

const router = Router();

router.get('/', getComunidadesController); //Rota GET para ir buscar todas as comunidades
router.get('/:id', getComuncidadesByIdController); //Rota GET para ir buscar todas as comunidades
router.get('/:id/publicacao', getPublicacaoComunidadeIdController); //Rota GET para ir buscar todas as publicações de determinada comunidade
router.post('/', createComunidadeController); //Rota POST para criar uma comunidade
router.put('/:id', atualizarComunidadeController); //Rota PUT para atualizar uma comunidade
router.delete('/:id', eliminarComunidadeController) //Rota DELETE para atualizar uma comunidade
router.put('/:id/criador', atualizarCriadorComunidadeController)
router.get('/:id/descricao', geraDescricaoController);
router.get('/utilizador/:id_utilizador', getComunidadesByUtilizadorController) //Rota GET para ir buscar as comunidades de um utilizador
//router.get('/:nome', getComunidadeByNomeController) //Rota GET para pesquisar comunidades por nome

export default router;