import { Router } from 'express';
import {getComunidades, createComunidade}from '../controllers/comunidade_controller.js';

const router = Router();

router.get('/', getComunidades); //Rota GET para ir buscar todas as comunidades
router.post('/', createComunidade);

//router.post('/authors', createFavoriteController);
//router.get('/:id/authors', getUserFavorite);

export default router;