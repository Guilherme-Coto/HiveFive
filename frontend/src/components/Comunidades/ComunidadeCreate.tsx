import { useState, useEffect } from 'react';
import axios from 'axios';

interface Topico {
  id: number;
  nome: string;
}

//Componente com o formulário para criar uma comunidade
export const ComunidadeCreate = ({ onCreated }: { onCreated: () => void }) => {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [regras, setRegras] = useState("");
  const [topicoId, setTopicoId] = useState(""); // Estado para o ID selecionado
  const [topicos, setTopicos] = useState<Topico[]>([]); // Lista de tópicos da API
  const [loadingDesc, setLoadingDesc] = useState(false); // estado de loading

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
        alert("Erro do Servidor: " + JSON.stringify(error.response.data));
      } else if (error instanceof Error) {
        console.log("Erro ao configurar pedido:", error.message);
        alert("Erro ao criar comunidade.");
      }
    }
  };

  //handler que substitui a descrição
  const handlerDescription = async () => {
    if (!nome || !topicoId) {
      alert("Preenche o nome e seleciona um tópico antes de gerar a descrição.");
      return;
    }

    setLoadingDesc(true);

    try {
      const res = await axios.post("http://localhost:3000/comunidade/descricao",
        {nome}
      );  
      setDescricao(res.data.descricao);
    } catch (error) {
      alert("Erro ao gerar descrição automática.");
      console.error(error);
    } finally {
      setLoadingDesc(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8 space-y-4">
      <h3 className="text-xl font-bold">Nova Comunidade</h3>
      
      <input 
        placeholder="Nome"
        value={nome} 
        onChange={e => setNome(e.target.value)}
        className="w-full p-2 border rounded"
        required 
      />

      <div>
        <label className="block text-sm font-medium mb-1">Selecione o Tópico:</label>
        <select 
          value={topicoId} 
          onChange={e => setTopicoId(e.target.value)}
          className="w-full p-2 border rounded bg-white"
          required
        >
          <option value="">-- Selecione um tópico --</option>
          {topicos.map(topico => (
            <option key={topico.id} value={topico.id}>
              {topico.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <textarea
          placeholder="Descrição"
          value={descricao}
          onChange={e => setDescricao(e.target.value)}
          className="w-full p-2 border rounded min-h-[100px]"
        />
        <button
          type="button"
          onClick={handlerDescription}
          disabled={loadingDesc}
          className="text-sm text-blue-600 hover:underline disabled:opacity-50"
        >
          {loadingDesc ? "A gerar..." : "Gerar descrição"}
        </button>
      </div>
      <textarea 
        placeholder="Regras"
        value={regras} 
        onChange={e => setRegras(e.target.value)}
        className="w-full p-2 border rounded"
      />

      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
        Criar Comunidade
      </button>
    </form>
  );
};