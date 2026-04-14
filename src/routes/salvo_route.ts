import express from "express";
import { salvarPublicacao } from "../controllers/salvo_controller.js";

const router = express.Router();

router.post("/:publicacaoId", salvarPublicacao);

export default router;