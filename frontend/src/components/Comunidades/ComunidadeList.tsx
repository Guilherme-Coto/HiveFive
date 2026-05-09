import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface Comunidade { 
  id: number; 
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
        <div key={t.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <span className="text-base font-bold text-slate-800">Nome:  </span><span>{t.nome}</span>
          <br></br>
          <span className="text-base font-bold mt-1">Descrição: </span><span>{t.descricao}</span>
          <br></br>
          <span className="text-base font-bold mt-1">Regras: </span><p>{t.regras}</p>
        
        </div>
      ))}
    </div>
  );
};

