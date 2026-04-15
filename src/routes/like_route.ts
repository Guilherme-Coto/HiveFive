import { Router } from 'express';
import { getLikeController, createLikeController, deleteLikeController } from "../controllers/like_controller.js";

const router = Router();

router.post("/:publicacaoId", createLikeController);
router.get("/:publicacaoId", getLikeController);
router.delete("/:publicacaoId", deleteLikeController);

export default router;