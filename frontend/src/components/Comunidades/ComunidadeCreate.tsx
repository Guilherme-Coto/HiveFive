import { useState, useEffect } from 'react';
import axios from 'axios';

interface Topico {
  id: number;
  nome: string;
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

//Componente com o formulário para criar uma comunidade
export const ComunidadeCreate = ({ onCreated }: { onCreated: () => void }) => {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [regras, setRegras] = useState("");
  const [topicoId, setTopicoId] = useState(""); // Estado para o ID selecionado
  const [topicos, setTopicos] = useState<Topico[]>([]); // Lista de tópicos da API
  const [loadingDesc, setLoadingDesc] = useState(false); // estado de loading
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };
  //vai buscar os tópicos à base de dados
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    axios.get('http://localhost:3000/topico/', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setTopicos(res.data))
    .catch(err => console.error("Erro ao carregar tópicos", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("authToken");

    try {
      await axios.post("http://localhost:3000/comunidade/", {
        nome,
        descricao,
        regras,
        topicoId: parseInt(topicoId)
      }, 
      {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNome(""); setDescricao(""); setRegras(""); setTopicoId("");
      onCreated();
    } 
    catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        mostrarAlerta("Erro do Servidor: " + JSON.stringify(error.response.data), "erro");
      } else if (error instanceof Error) {
        console.log("Erro ao configurar pedido:", error.message);
        mostrarAlerta("Erro ao criar comunidade.", "erro");
      }
    }
  };

  //handler que substitui a descrição
  const handlerDescription = async () => {
    if (!nome || !topicoId) {
      mostrarAlerta("Preenche o nome e seleciona um tópico antes de gerar a descrição.", "erro");
      return;
    }

    setLoadingDesc(true);

    try {
      const res = await axios.post("http://localhost:3000/comunidade/descricao",
        {nome}
      );  
      setDescricao(res.data.descricao);
    } catch (error) {
      mostrarAlerta("Erro ao gerar descrição automática.", "erro");
      console.error(error);
    } finally {
      setLoadingDesc(false);
    }
  };

  return (
      <div className="flex justify-center items-center py-10 px-10">
    <div className="bg-[#f7e9a1] w-full py-[70px] px-20 shadow-sm rounded-lg w-[60vh] h-[75vh]">
    <h3 className="text-xl font-bold titulo text-center ">Nova Comunidade</h3>
    <form onSubmit={handleSubmit} >

      <div className="mt-5">
      <label className="texto" style={{ fontWeight: "bold"}}>Nome:</label>

      <input
        value={nome} 
        onChange={e => setNome(e.target.value)}
        required 
      />
      </div>

      <div>
        <label className="texto" style={{ fontWeight: "bold"}}>Selecione o Tópico:</label>
        <select 
          value={topicoId} 
          onChange={e => setTopicoId(e.target.value)}
          className="caixa"
          required
        >
          <option value="" className="texto">-- Selecione um tópico --</option>
          {topicos.map(topico => (
            <option className="caixa" key={topico.id} value={topico.id}>
              {topico.nome}
            </option>
          ))}
        </select>
      </div>
        <div>
      <label className="texto" style={{ fontWeight: "bold"}}>Descrição:</label>
        <textarea
          value={descricao}
          onChange={e => setDescricao(e.target.value)}
          className="caixa"
        />
        <button
          type="button"
          onClick={handlerDescription}
          disabled={loadingDesc}
          className="text-sm text-blue-600 hover:underline disabled:opacity-50 texto"
        >
          {loadingDesc ? "A gerar..." : "Gerar descrição"}
        </button>
        </div>

        <label className="texto" style={{ fontWeight: "bold"}}>Regras:</label>
      <textarea
        value={regras} 
        onChange={e => setRegras(e.target.value)}
      />

      <div className="flex justify-center pt-6">
        <button type="submit" className="texto
              px-8 py-2
              bg-[#4f3119]
              text-[#fdf5d7]
              rounded-[10px]
              hover:text-[#4f3119] hover:bg-[#4f3119]/30 px-4 py-2 rounded-lg'
              transition-all duration-300
              font-marker text-lg
            ">Criar Comunidade </button>
            </div>
    </form>
    {/* Alerta */}
      {alerta.tipo && (
        <div className="fixed bottom-5 right-5 z-50 animate-slideUp">
          <div className={`px-6 py-4 rounded-2xl border-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] font-black flex items-center gap-3 transition-all ${
            alerta.tipo === 'sucesso' ? 'bg-[#f7e9a1] border-[#4f3119] text-[#4f3119]' : 'bg-[#f7e9a1] border-[#cf391f] text-[#cf391f]'
          }`}>
            <span className="text-xl">{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
            {alerta.mensagem}
          </div>
        </div>
      )}
    </div>
    </div>
  );
};