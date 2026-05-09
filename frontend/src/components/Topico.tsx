import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface Topico { 
  id: number; 
  nome: string; 
  descricao: string; 
}

export const TopicoList = () => {
  const [topicos, setTopicos] = useState<Topico[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTopicos = useCallback(() => {
    setLoading(true);

    const token = localStorage.getItem("authToken");

    axios.get('http://localhost:3000/topico/', {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
    .then(response => {
      console.log("Tópicos recebidos:", response.data); 
      setTopicos(response.data);
      setLoading(false);
    })
    .catch(error => {
      console.error('Erro ao carregar tópicos:', error);
      setLoading(false);
    });
  }, []);

  useEffect(() => { fetchTopicos(); }, [fetchTopicos]);

  if (loading) return <div className="text-center animate-pulse py-20">A carregar tópicos...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {topicos.map(t => (
        <div key={t.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <span className="text-base font-bold text-slate-800">Nome:  </span><span>{t.nome}</span>
          <br></br>
          <span className="text-base font-bold mt-1">Descrição: </span><span>{t.descricao}</span>
        </div>
      ))}
    </div>
  );
};