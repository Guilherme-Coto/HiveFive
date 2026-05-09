import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface Comunidade { 
  comunidadeId: number; 
  nome: string; 
  descricao: string; 
  regras: string;
  topico: string;
}


//Componente que lista as comunidades
export const ComunidadeList = () => {
  const [comunidades, setComunidade] = useState<Comunidade[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => { fetchComunidades(); }, [fetchComunidades]);

  if (loading) return <div className="text-center animate-pulse py-20">A carregar comunidades...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {comunidades.map(t => (
      <div key={t.comunidadeId} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
        hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
        
        <p><span className="text-base font-bold text-slate-800">Nome: </span>{t.nome}</p>
        <p><span className="text-base font-bold mt-1">Descrição: </span>{t.descricao}</p>
        <p><span className="text-base font-bold mt-1">Regras: </span>{t.regras}</p>

      </div>
    ))}
    </div>
  );
};

