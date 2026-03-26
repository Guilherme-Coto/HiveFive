import { Router } from 'express';
import * as comunidade_controller from '../controllers/comunidade_controller.js';

const router = Router();

router.get('/',comunidade_controller.getComunidades); //Rota GET para ir buscar todas as comunidades
//router.post('/', createUserController);

//router.post('/authors', createFavoriteController);
//router.get('/:id/authors', getUserFavorite);


export default router;