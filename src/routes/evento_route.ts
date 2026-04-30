import { Router } from 'express';
import { getEventoController, createEventoController, atualizarEventoController, eliminarEventoController }from '../controllers/evento_controller.js';
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();

router.get('/',authGuard, getEventoController); //Rota GET para ir buscar todas os eventos
router.post('/',authGuard, createEventoController); //Rota POST para criar um evento
router.put('/:id',authGuard, atualizarEventoController); //Rota PUT para atualizar um evento
router.delete('/:id',authGuard, eliminarEventoController); //Rota DELETE para eliminar um evento

export default router;