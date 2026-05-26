import { Router } from 'express';
import { getSalvosByUserController, getComentariosByUserController,getUsers, getOneUSer, getPublicacoesByUserController,createUserController, atualizarUserController, eliminarUserController, loginUserController, getComunidadesByUtilizadorController, getProdutosSeguidosByUserController, getNotificacoesByUserController, getDenunciasByUserController, adicionarProdutoFavoritoController, removerProdutoFavoritoController, getVotacoesByUserController , getSubComunidadesByUtilizadorController } from '../controllers/utilizador_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
import { upload } from '../middlewares/uploads.js';

const router = Router();
router.get('/', getUsers);
router.get('/:id',authGuard, getOneUSer);
router.get('/:id/publicacao', authGuard, getPublicacoesByUserController); // publicações de user
router.get('/:id/comentario', authGuard, getComentariosByUserController);
router.get('/:id/salvo',authGuard, getSalvosByUserController); // salvos de user
router.post('/', upload.single('avatar'), createUserController);
router.post('/login', loginUserController)
router.put('/:id',authGuard, atualizarUserController);
router.delete('/:id',authGuard, eliminarUserController)
router.get('/:id/produtos', authGuard,getProdutosSeguidosByUserController);
router.get('/:id/notificacao',authGuard, getNotificacoesByUserController); // Rota para obter notificações de um utilizador
router.get('/:id/denuncia',authGuard, getDenunciasByUserController);
router.get('/:id/comunidade',authGuard, getComunidadesByUtilizadorController) //Rota GET para ir buscar as comunidades de um utilizador
router.get('/:id/subcomunidade', authGuard, getSubComunidadesByUtilizadorController)
router.get('/:id/produtos', authGuard, getProdutosSeguidosByUserController);
router.post('/:id/favorito', authGuard, adicionarProdutoFavoritoController);
router.delete('/:id/favorito', authGuard, removerProdutoFavoritoController);
router.get('/:id/votacoes', authGuard, getVotacoesByUserController);
export default router;
