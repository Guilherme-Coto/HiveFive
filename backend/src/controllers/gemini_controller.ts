import { Request, Response } from 'express';
import * as gemini_service from '../services/llm/gemini_service';

//Função que chama o serviço de chat do gemini
export const questionToGeminiController = async (req: Request, res: Response) => {
    const { message, history } = req.body;

    try {
        const { resposta, novoHistorico } = await gemini_service.chatAjuda(message, history || []);

        return res.status(200).json({
            text: resposta,
            history: novoHistorico 
        });

    } catch (error) {
        return res.status(500).json({ error: "Erro ao processar ajuda." });
    }
};