import { Router } from 'express';
import { getTopicoController, createTopicoController, atualizarTopicoController, eliminarTopicoController, getComunidadesByTopicoController, getTopicoByIdController }from '../controllers/topico_controller.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();

router.get('/', authGuard, getTopicoController); //Rota GET para ir buscar todas os tópicos
router.get('/:id', authGuard, getTopicoByIdController); //Rota GET para ir buscar um tópico

router.post('/', authGuard, createTopicoController); //Rota POST para criar um tópico
router.put('/:id',authGuard, atualizarTopicoController); //Rota PUT para atualizar um tópico
router.delete('/:id', authGuard, eliminarTopicoController); //Rota DELETE para eliminar um topico
router.get('/:id/comunidade', authGuard, getComunidadesByTopicoController) //Rota GET para ir buscar as comunidades por tópico

export default router;