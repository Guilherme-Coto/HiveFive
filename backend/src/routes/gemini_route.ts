import { Router } from 'express';
import { questionToGeminiController } from '../controllers/gemini_controller';

const router = Router();

router.post("/chat", questionToGeminiController);

export default router;