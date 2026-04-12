import { Router } from 'express';
import { getProdutosController, createProdutoController, seguirProdutoController, deixarSeguirProdutoController, atualizarPrecoProdutoController, eliminarProdutoController } from '../controllers/produto_controller.js';

const router = Router();

router.get('/', getProdutosController);
router.post('/', createProdutoController);
router.post('/:id/seguir', seguirProdutoController);
router.post('/:id/deixar_seguir', deixarSeguirProdutoController);
router.put('/:id/preco', atualizarPrecoProdutoController);
router.delete('/:id', eliminarProdutoController);

export default router;