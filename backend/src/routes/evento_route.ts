import { Router } from 'express';
import { getEventoController, createEventoController, atualizarEventoController, eliminarEventoController, createMessageInChatEventoController, getMessageInChatEventoController, getEventoByIdController }from '../controllers/evento_controller.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();

router.get('/',authGuard, getEventoController); //Rota GET para ir buscar todas os eventos
router.get('/:id', authGuard, getEventoByIdController)
router.post('/',authGuard, createEventoController); //Rota POST para criar um evento
router.put('/:id',authGuard, atualizarEventoController); //Rota PUT para atualizar um evento
router.delete('/:id',authGuard, eliminarEventoController); //Rota DELETE para eliminar um evento

router.get('/:id/mensagem', authGuard, getMessageInChatEventoController);
router.post('/:id/mensagem', authGuard, createMessageInChatEventoController); //Rota post para ir buscar as mensagens

export default router;