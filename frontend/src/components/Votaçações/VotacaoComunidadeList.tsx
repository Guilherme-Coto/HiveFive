import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

/** Funcional mas não implementado */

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

export const VotacaoList = () => {
  const [votacao, setVotacao] = useState<Votacao[]>([]);
  const [loading, setLoading] = useState(true);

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
        </div>
        ))}
    </div>
  );    
}