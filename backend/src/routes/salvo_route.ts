import { Router } from 'express';
import { getSalvoController, createSalvoController } from "../controllers/salvo_controller.js";

const router = Router();

router.get('/', getSalvoController); //Rota GET para ir buscar todos os salvos
router.post("/:publicacaoId", createSalvoController); //Rota POST para salvar uma publicação

export default router;