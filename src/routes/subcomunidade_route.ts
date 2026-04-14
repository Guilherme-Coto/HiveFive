import { Router } from 'express';
import { getSubComunidadesController, createSubComunidadeController, atualizarSubComunidadeController, eliminarSubComunidadeController, getSubComunidadesByComunidadesController, joinUtilizadorToSubComunidadeController } from '../controllers/subcomunidade_controller.js';

const router = Router();

router.get('/', getSubComunidadesController); //Rota GET para ir buscar todas as sub-comunidades
router.post('/', createSubComunidadeController); //Rota POST para criar uma sub-comunidade
router.put('/:id', atualizarSubComunidadeController); //Rota PUT para atualizar uma sub-comunidade
router.delete('/:id', eliminarSubComunidadeController); //Rota DELETE para eliminar uma sub-comunidade

router.get('/comunidade/:id', getSubComunidadesByComunidadesController); //Rota GET para ir buscar todas as sub-comunidades da comunidade
router.post('/utilizador/:id', joinUtilizadorToSubComunidadeController);


export default router;