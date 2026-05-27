import { useState } from 'react';
import axios from 'axios';

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

interface EventoCreateProps {
  subComunidadeId: number;
  onCreated: () => void;
}

export const EventoCreate = ({ subComunidadeId, onCreated }: EventoCreateProps) => {
  const [nome, setNome] = useState("");
  const [duracao, setDuracao] = useState("");
  const [data_inicio, setData_inicio] = useState("");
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
      await axios.post("http://localhost:3000/evento/", {
        nome,
        duracao,
        comunidadeId: subComunidadeId,
        data_inicio,
      }, 
      {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNome(""); 
      setData_inicio(""); 
      setDuracao("");
      onCreated();
      mostrarAlerta("Evento criado com sucesso!", "sucesso");
    } 
    catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        mostrarAlerta("Erro do Servidor: " + JSON.stringify(error.response.data), "erro");
      } else if (error instanceof Error) {
        console.log("Erro ao configurar pedido:", error.message);
        mostrarAlerta("Erro ao criar evento.", "erro");
      }
    }
  };

  return (
    <div className="flex justify-center items-center py-10 px-10">
      <div className="bg-[#f7e9a1] w-full py-[70px] px-20 shadow-sm rounded-lg sm:w-[60vh] h-[75vh]">
        <h3 className="text-xl font-bold titulo text-center">Novo Evento</h3>
        <form onSubmit={handleSubmit}>
          <div className="mt-20 flex flex-col">
            <label className="texto" style={{ fontWeight: "bold" }}>Nome:</label>
            <input
              className="caixa mt-1 p-2 border rounded"
              value={nome} 
              onChange={e => setNome(e.target.value)}
              required 
            />
          </div>
          <div className="mt-5 flex flex-col">
            <label className="texto" style={{ fontWeight: "bold" }}>Data de Início:</label>
            <input
              type="datetime-local"
              className="caixa mt-1 p-2 border rounded"
              value={data_inicio} 
              onChange={e => setData_inicio(e.target.value)}
              required/>
          </div>
          <div className="mt-5 flex flex-col">
            <label className="texto" style={{ fontWeight: "bold" }}>Duração em minutos:</label>
            <input
              type="text"
              className="caixa mt-1 p-2 border rounded"
              value={duracao} 
              onChange={e => setDuracao(e.target.value)}
              required/>
          </div>
          <div className="flex justify-center pt-8">
            <button 
              type="submit" 
              className="texto px-8 py-2 bg-[#4f3119] text-[#fdf5d7] rounded-[10px] hover:text-[#4f3119] hover:bg-[#4f3119]/30 transition-all duration-300 font-marker text-lg"          >
              Criar Evento
            </button>
          </div>
        </form>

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