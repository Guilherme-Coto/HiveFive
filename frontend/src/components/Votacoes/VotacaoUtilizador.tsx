import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

/** Não funcional */


interface Votacao {
  _id: string; 
  criador_id: number;
  metadata: {
    nome: string;
    descricao: string;
    data_fim: string;
    total_votos_necessarios: number;
    comunidade_proposta: string;
    estado: string;
  };
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

export const VotacaoList = () => {
  const [votacao, setVotacao] = useState<Votacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingId, setVotingId] = useState<string | null>(null); // Estado para feedback de clique
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };
  const fetchVotacoes = useCallback(() => {
    setLoading(true);
    const token = localStorage.getItem("authToken");

    axios.get('http://localhost:3000/votacao?tipo=comunidade&estado=ativa', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(response => {
      setVotacao(response.data);
      setLoading(false);
    })
    .catch(error => {
      console.error('Erro ao carregar tópicos:', error);
      setLoading(false);
    });
  }, []);

  const handleVotar = async (votacaoId: string) => {
    setVotingId(votacaoId); //qual a votação a tratar
    const token = localStorage.getItem("authToken");

    try {
      await axios.post(`http://localhost:3000/votacao/${votacaoId}/votar`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      mostrarAlerta("Voto registado com sucesso!", "sucesso");
      fetchVotacoes();
    } catch (error) {
      console.error('Erro ao votar:', error);
      mostrarAlerta("Erro ao processar o seu voto.", "erro");
    } finally {
      setVotingId(null);
    }
  };

  useEffect(() => { fetchVotacoes(); }, [fetchVotacoes]);

  if (loading) return <div className="text-center animate-pulse py-20">A carregar votações...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
        {votacao.map(v => (
        <div key={v._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 
            hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
            
            {/* Aceder via v.metadata */}
            <h3 className="text-lg font-bold text-slate-800 mb-2">{v.metadata.nome}</h3>
            <p className="text-gray-600 text-sm mb-4 flex-grow">{v.metadata.descricao}</p>
            
            <div className="text-xs text-slate-500 mb-4">
            <p><strong>Limite:</strong> {new Date(v.metadata.data_fim).toLocaleDateString()}</p>
            <p><strong>Comunidade:</strong> {v.metadata.comunidade_proposta}</p>
            </div>

            <button
            onClick={() => handleVotar(v._id)} // Passa o _id correto
            className={`w-full py-2 px-4 rounded-lg font-semibold text-white transition-colors
                ${votingId === v._id 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'}`}
            >
            {votingId === v._id ? 'A processar...' : 'Votar'}
            </button>
        </div>
        ))}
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
  );    
}