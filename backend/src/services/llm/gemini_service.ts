import { GoogleGenAI } from '@google/genai';

//Cria o cliente do Gemini
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('A variável de ambiente GEMINI_API_KEY não está definida.');
}

const ai = new GoogleGenAI({ apiKey });


export async function gerarDescricao(tema: string): Promise<string> {
  const prompt = `Crie uma descrição criativa, apelativa para uma comunidade com o seguinte tema: "${tema}". 
                  A descrição deve ter entre  2 a 3 frases, ser num tom amigável, usar um vocabulário moderno e estar em português de portugal.
                  Apenas quero que dês no output a descrição.`;

  try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return response.text ?? 'Erro: A resposta da IA está vazia.';
    } catch (error) {
      console.error('Erro ao comunicar com o Gemini:', error);
      throw new Error('Não foi possível gerar a descrição.');
    }
}