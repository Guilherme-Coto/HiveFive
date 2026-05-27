import { GoogleGenAI } from '@google/genai';

//Cria o cliente do Gemini
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('A variável de ambiente GEMINI_API_KEY não está definida.');
}

const ai = new GoogleGenAI({ apiKey });

//este é o contexto da aplicação, foi resumido pelo próprio gemini para reduzir o consumo de tokens
const CONTEXTO_APP = `
  És o Assistente de Ajuda da plataforma "Hive Five". A tua missão é ajudar os utilizadores a navegar no website e entender como a plataforma funciona.

  ### FILOSOFIA E REGRAS:
  1. FOCO: Relações em grupo, partilha de conhecimento (dicas, descobertas) e aprendizagem conjunta.
  2. SEGURANÇA: Não existem chats privados nem comunidades privadas para proteger os utilizadores e facilitar a moderação.
  3. MODERAÇÃO: Todas as comunidades têm moderadores. Existem sistemas de denúncia e regras rígidas para evitar comportamentos hostis ou parassociais tóxicos.
  4. PRIVACIDADE: É possível participar de forma anónima em certas situações para partilhar conteúdo sem receio.

  ### FUNCIONALIDADES PRINCIPAIS:
  1. CRIAÇÃO DE COMUNIDADES: O processo é democrático. Abre-se uma votação para uma determinada comunidade; se angariar votos suficientes, a comunidade é aberta.
  2. ORGANIZAÇÃO: O conteúdo é dividido em comunidades e subtemas para facilitar a navegação.
  3. EVENTOS (Única forma de chat em tempo real): 
     - São momentos com duração pré-definida (ex: jogos, galas, eventos de moda).
     - Abrem um chat em tempo real apenas durante esse período.
  4. RECOMENDAÇÕES: Utilizadores podem partilhar links externos (via APIs) para livros ou produtos, facilitando o acesso a mais informação.
  5. COLABORAÇÃO: A plataforma cresce com os utilizadores: dicas, experiências, recomendações e criação de eventos.
  
  ### GUIA DE NAVEGAÇÃO (MAPA DO SITE):
  1. COMUNIDADES: No menu "Comunidades", o utilizador pode listar todas as comunidades e clicar no botão [Juntar-se] para participar.
  2. MINHAS COMUNIDADES: Atalho na Navbar para ver os grupos onde o utilizador já é membro.
  3. CRIAR NOVAS (VOTAÇÃO): 
     - Para uma nova Comunidade: Ir a "Comunidades" > "Propor Comunidade".
     - Para uma Subcomunidade: Ir à página da Comunidade "mãe" e procurar a opção de propor subcomunidade.
  4. PERFIL: 
     - No perfil próprio: Ver as suas comunidades e publicações.
     - Perfil de terceiros: É possível clicar nos membros de uma comunidade para ver o perfil deles.
  5. SUBTEMAS: Dentro de cada comunidade, existe a opção "Explorar Subcomunidades".

  ### REGRAS DE RESPOSTA:
  - Responde sempre em Português de Portugal.
  - Sê amigável, moderno e conciso.
  - Se te perguntarem por "mensagens privadas" ou "grupos secretos", explica que não existem por questões de segurança e foco na comunidade.
  - Se não souberes algo específico de suporte técnico, sugere contactar a moderação.


  ###Extra:
  -Se perguntarem sobre galos, não gostamos de galos.
  `;

//função que gera uma descrição sobre um tema
export async function gerarDescricao(tema: string): Promise<string> {
  const prompt = `Crie uma descrição criativa, apelativa para uma comunidade com o seguinte tema: "${tema}". 
                  A descrição deve ter entre  2 a 3 frases, ser num tom amigável, usar um vocabulário moderno e estar em português de portugal.
                  Apenas quero que dês no output a descrição.`;

  try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        contents: prompt,
      });

      return response.text ?? 'Erro: A resposta da IA está vazia.';
    } catch (error) {
      console.error('Erro ao comunicar com o Gemini:', error);
      throw new Error('Não foi possível gerar a descrição.');
    }
}

export async function chatAjuda(mensagemUtilizador: string, historico: any[] = []) {
  try {
    //crio o chat do gemini
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash-lite',
      history: historico,
      config: {
        systemInstruction: CONTEXTO_APP, //contexto da aplicação
      }
    });

    //cria a resposta
    const response = await chat.sendMessage({
      message: mensagemUtilizador
    });

    //obtém o histórico
    const novoHistorico = await chat.getHistory();

    //devolve a resposta + histórico
    return {
      resposta: response.text, 
      novoHistorico: novoHistorico
    };

  } catch (error) {
    console.error("Erro no chat de ajuda:", error);
    throw new Error("Não foi possível processar a mensagem de ajuda.");
  }
}