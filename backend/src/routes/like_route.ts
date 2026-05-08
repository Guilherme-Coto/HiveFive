import { Router } from 'express';
import { getLikeController, createLikeController } from "../controllers/like_controller.js";
import { authGuard } from '../middlewares/authGuard.js';

const router = Router();

router.post("/:publicacaoId",authGuard, createLikeController);
router.get("/:publicacaoId", authGuard, getLikeController);

export default router;