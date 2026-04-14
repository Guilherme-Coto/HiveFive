import { Router } from 'express';
import { getComunidadesController, createComunidadeController, atualizarComunidadeController, eliminarComunidadeController, atualizarCriadorComunidadeController } from '../controllers/comunidade_controller.js';

const router = Router();

router.get('/', getComunidadesController); //Rota GET para ir buscar todas as comunidades
router.post('/', createComunidadeController); //Rota POST para criar uma comunidade
router.put('/:id', atualizarComunidadeController); //Rota PUT para atualizar uma comunidade
router.delete('/:id', eliminarComunidadeController) //Rota DELETE para atualizar uma comunidade
router.put('/:id/:id_utilizador', atualizarCriadorComunidadeController)

export default router;