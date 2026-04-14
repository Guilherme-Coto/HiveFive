import express from "express";
import { likePublicacao } from "../controllers/like_controller.js";

const router = express.Router();

router.post("/:publicacaoId", likePublicacao);

export default router;