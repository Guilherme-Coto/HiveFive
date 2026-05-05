import { Router } from 'express';
import {
    getAllProdutosController,
    getProdutoByIdController,
    getProdutosByUtilizadorController,
    createProdutoController,
    updateProdutoController,
    deleteProdutoController
} from '../controllers/produto_controller.js';

const router = Router();

router.get('/', getAllProdutosController);
router.get('/:id', getProdutoByIdController);
router.get('/utilizador/:utilizador_id', getProdutosByUtilizadorController);
router.post('/', createProdutoController);
router.put('/:id', updateProdutoController);
router.delete('/:id', deleteProdutoController);

export default router;