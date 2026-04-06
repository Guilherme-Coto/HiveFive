import { Router } from 'express';
import { getEventoController, createEventoController, atualizarEventoController, eliminarEventoController }from '../controllers/evento_controller.js';

const router = Router();

router.get('/', getEventoController); //Rota GET para ir buscar todas os eventos
router.post('/', createEventoController); //Rota POST para criar um evento
router.put('/:id', atualizarEventoController); //Rota PUT para atualizar um evento
router.delete('/:id', eliminarEventoController); //Rota DELETE para eliminar um evento

export default router;