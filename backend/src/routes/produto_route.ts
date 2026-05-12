import { Router } from 'express';
import {
    getAllProdutosController,
    getProdutoByIdController,
    createProdutoController,
    updateProdutoController,
    deleteProdutoController
} from '../controllers/produto_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

// GET /produto?utilizador_id=1 (query param para filtrar)
router.get('/',authGuard, getAllProdutosController);
router.get('/:id',authGuard, getProdutoByIdController);
router.post('/', authGuard, createProdutoController);
router.put('/:id', authGuard, updateProdutoController);
router.delete('/:id', authGuard, deleteProdutoController);

export default router;