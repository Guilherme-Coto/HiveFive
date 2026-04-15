import { Router } from 'express';
import { getSalvosByUserController, getSalvoController, createSalvoController, eliminarSalvoController } from "../controllers/salvo_controller.js";

const router = Router();

router.get('/utilizador/:utilizadorId', getSalvosByUserController); // salvos de user
router.get('/', getSalvoController); //Rota GET para ir buscar todos os salvos
router.post("/:publicacaoId", createSalvoController); //Rota POST para salvar uma publicação
router.delete("/:publicacaoId", eliminarSalvoController); //Rota DELETE para eliminar salvo

export default router;