import { Router } from 'express';
import { getProdutosController, getProdutoByIdController, searchProdutosController, createProdutoController, seguirProdutoController, deixarSeguirProdutoController, atualizarPrecoProdutoController, eliminarProdutoController } from '../controllers/produto_controller.js';

const router = Router();

router.get('/', getProdutosController); //Rota GET para ir buscar todos os produtos
router.get('/:id', getProdutoByIdController); //Rota GET para ir buscar um produto por ID
router.get('/pesquisar/:nome', searchProdutosController); //Rota GET para pesquisar produtos por nome
router.post('/', createProdutoController); //Rota POST para criar um produto
router.post('/:id/seguir', seguirProdutoController); //Rota POST para seguir um produto
router.post('/:id/deixar_seguir', deixarSeguirProdutoController); //Rota POST para deixar de seguir um produto
router.put('/:id/preco', atualizarPrecoProdutoController); //Rota PUT para atualizar o preço de um produto
router.delete('/:id', eliminarProdutoController); //Rota DELETE para eliminar um produto

export default router;