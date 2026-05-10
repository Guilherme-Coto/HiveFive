import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface Comunidade { 
  comunidadeId: number; 
  nome: string; 
  descricao: string; 
  regras: string;
  topico: string;
}

interface Props {
  onOpenComunidade: (id: number) => void;
}

//Componente que lista as comunidades
export const ComunidadeList = ({ onOpenComunidade }: Props) => {
  const [comunidades, setComunidade] = useState<Comunidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<number | null>(null);

  const { userId } = useAuth();

  const fetchComunidades = useCallback(() => {
    setLoading(true);

    const token = localStorage.getItem("authToken");

    axios.get('http://localhost:3000/comunidade/', {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
    .then(response => {
      setComunidade(response.data);
      setLoading(false);
    })
    .catch(error => {
      console.error('Erro ao carregar tópicos:', error);
      setLoading(false);
    });
  }, []);

  const handleJuntar = useCallback((comunidadeId: number) => {
    if (!userId) return;

    setJoining(comunidadeId); 
    const token = localStorage.getItem("authToken");

    axios.post(`http://localhost:3000/membro/comunidade/`, 
      { id_utilizador: userId, 
        id_comunidade: comunidadeId,
      },

      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(() => {
      alert('Entraste na comunidade!');
      setJoining(null);
    })
    .catch(error => {
      console.error('Erro ao entrar na comunidade:', error);
      alert('Erro ao entrar na comunidade.');
      setJoining(null);
    });
  }, [userId]);

  useEffect(() => { fetchComunidades(); }, [fetchComunidades]);

  if (loading) return <div className="text-center animate-pulse py-20">A carregar comunidades...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {comunidades.map(c => (
      <div key={c.comunidadeId} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
        hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
        
        <p><span className="text-base font-bold text-slate-800">Nome: </span>{c.nome}</p>
        <p><span className="text-base font-bold mt-1">Descrição: </span>{c.descricao}</p>
        <p><span className="text-base font-bold mt-1">Regras: </span>{c.regras}</p>
        <div className="flex gap-2 mt-4">
          <button 
              onClick={() => handleJuntar(c.comunidadeId)}
              disabled={joining === c.comunidadeId} 
              className="bg-yellow-400 px-4 py-2 rounded-lg hover:bg-yellow-500 disabled:opacity-50">
              {joining === c.comunidadeId ? 'A juntar...' : 'Juntar'}
          </button>
          <button 
              onClick={() => onOpenComunidade(c.comunidadeId)}
              className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700">
              Ver
          </button>
        </div>
      </div>
    ))}
    </div>
  );
};

