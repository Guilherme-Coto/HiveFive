import { Router } from 'express';
import { getLikeController, createLikeController } from "../controllers/like_controller.js";

const router = Router();

router.post("/:publicacaoId", createLikeController);
router.get("/:publicacaoId", getLikeController);

export default router;