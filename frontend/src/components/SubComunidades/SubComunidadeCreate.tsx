import { useState } from 'react';
import axios from 'axios';

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

interface SubComunidadeCreateProps {
  comunidadeId: number;
  onCreated: () => void;
}


//Componente com o formulário para criar uma sub-comunidade
export const SubComunidadeCreate = ({ comunidadeId, onCreated }: SubComunidadeCreateProps) => {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [regras, setRegras] = useState("");
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("authToken");

    try {
      await axios.post("http://localhost:3000/comunidade/", {
        nome,
        descricao,
        regras,
        comunidadePaiId: comunidadeId,
      }, 
      {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNome(""); setDescricao(""); setRegras("");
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

  return (
    <div className="flex justify-center items-center py-10 px-10">
    <div className="bg-[#f7e9a1] w-full py-[70px] px-20 shadow-sm rounded-lg w-[60vh] h-[75vh]">
    <h3 className="text-xl font-bold titulo text-center ">Nova Sub-Comunidade</h3>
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
      <label className="texto" style={{ fontWeight: "bold"}}>Descrição:</label>
        <textarea
          value={descricao}
          onChange={e => setDescricao(e.target.value)}
          className="caixa"/>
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