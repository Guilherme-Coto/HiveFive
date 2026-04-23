import { Router } from 'express';
import { getTopicoController, createTopicoController, atualizarTopicoController, eliminarTopicoController, getComunidadesByTopicoController }from '../controllers/topico_controller.js';

const router = Router();

router.get('/', getTopicoController); //Rota GET para ir buscar todas os tópicos
router.post('/', createTopicoController); //Rota POST para criar um tópico
router.put('/:id', atualizarTopicoController); //Rota PUT para atualizar um tópico
router.delete('/:id', eliminarTopicoController); //Rota DELETE para eliminar um topico
router.get('/:id/comunidade', getComunidadesByTopicoController) //Rota GET para ir buscar as comunidades por tópico

export default router;