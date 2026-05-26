import { Router } from 'express';
import { getPublicacaoByIdController, getComentariosByPublicacaoController ,getPublicacaoController, createPublicacaoController, atualizarPublicacaoController, eliminarPublicacaoController, getPublicacaoComunidadeIdController, getPublicacaoSubComunidadeIdController } from '../controllers/publicacao_controller.js';
import { authGuard } from '../middlewares/authGuard.js';
import { upload } from "../middlewares/uploads.js";

const router = Router();

router.get('/', getPublicacaoController); //Rota GET para ir buscar todas as publicações
router.post('/', authGuard, upload.single("midia"), createPublicacaoController); //Rota POST para criar uma publicação
router.get('/subcomunidade/:id',authGuard,getPublicacaoSubComunidadeIdController);
router.get('/:id',authGuard, getPublicacaoByIdController); // uma publicação
router.get('/comunidade/:id', authGuard, getPublicacaoComunidadeIdController);
router.get('/:id/comentario', authGuard, getComentariosByPublicacaoController);
router.put('/:id', authGuard, upload.single("midia"),atualizarPublicacaoController); //Rota PUT para atualizar uma publicação
router.delete('/:id',authGuard, eliminarPublicacaoController); //Rota DELETE para eliminar uma publicação

export default router;