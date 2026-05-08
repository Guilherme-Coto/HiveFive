import { Router } from 'express';
import { getSalvoController, createSalvoController } from "../controllers/salvo_controller.js";
import { authGuard } from '../middlewares/authGuard.js';
const router = Router();

router.get('/',authGuard, getSalvoController); //Rota GET para ir buscar todos os salvos
router.post("/:publicacaoId", authGuard, createSalvoController); //Rota POST para salvar uma publicação

export default router;