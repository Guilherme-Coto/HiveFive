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

interface SubComunidade {
  comunidadeId: number,
  nome: string,
  descricao: string,
  regras: string,
  comunidadePai: number
}

interface Props {
  onOpenComunidade: (id: number) => void;
}

//Componente que lista as comunidades
export const ComunidadeUserList = ({ onOpenComunidade }: Props) => {
  const [comunidades, setComunidades] = useState<Comunidade[]>([]);
  const [subComunidades, setSubComunidades] = useState<SubComunidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [leavingSub, setLeavingSub] = useState<number | null>(null);

  const { userId } = useAuth();

  const fetchComunidades = useCallback(async () => {
    setLoading(true);


    try{
      const token = localStorage.getItem("authToken");
      const [comunidades, subcomunidades] = await Promise.all([
        axios.get(`http://localhost:3000/utilizador/${userId}/comunidade`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/utilizador/${userId}/subcomunidade`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setComunidades(comunidades.data)
      setSubComunidades(subcomunidades.data)
    }
    catch(error){
      console.error('Erro ao carregar comunidades ou subcomunidades:', error);
      alert("Erro ao carregar as comunidades do utilizador.")
    }
    finally{
      setLoading(false);
    }

  }, []);

  const handleSair = useCallback((comunidadeId: number) => {
    if (!userId) return;

    setLeaving(comunidadeId); 
    const token = localStorage.getItem("authToken");

      axios.delete(`http://localhost:3000/comunidade/${comunidadeId}/membro`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { 
          id_utilizador: userId, 
        }
      })
    .then(() => {
      alert('Saiste da comunidade!');
      setLeaving(null);
      fetchComunidades();
    })
    .catch(error => {
      console.error('Erro ao sair da comunidade:', error);
      alert('Erro ao sair da comunidade.');
      setLeaving(null);
    });
  }, [userId]);

  const handleSairSubComunidade = useCallback((comunidadeId: number) => {
    if (!userId) return;

    setLeavingSub(comunidadeId); 
    const token = localStorage.getItem("authToken");

      axios.delete(`http://localhost:3000/subcomunidade/${comunidadeId}/membro`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { 
          id_utilizador: userId, 
        }
      })
    .then(() => {
      alert('Saiste da sub-comunidade!');
      setLeavingSub(null);
      fetchComunidades();
    })
    .catch(error => {
      console.error('Erro ao sair da sub-comunidade:', error);
      alert('Erro ao sair da sub-comunidade.');
      setLeavingSub(null);
    });
  }, [userId]);

  useEffect(() => { fetchComunidades(); }, [fetchComunidades]);

  if (loading) return <div className="text-center animate-pulse py-20">A carregar comunidades...</div>;

  return (
    <div>
      <h1>Todas as comunidades do utilizador</h1>
      <h2>Comunidades</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {comunidades.map(c => (
        <div key={c.comunidadeId} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          
          <p><span className="text-base font-bold text-slate-800">Nome: </span>{c.nome}</p>
          <p><span className="text-base font-bold mt-1">Descrição: </span>{c.descricao}</p>
          <p><span className="text-base font-bold mt-1">Regras: </span>{c.regras}</p>
          <div className="flex gap-2 mt-4">
            <button 
                onClick={() => handleSair(c.comunidadeId)}
                disabled={leaving === c.comunidadeId} 
                className="bg-red-400 px-4 py-2 rounded-lg hover:bg-red-500 disabled:opacity-50">
                {leaving === c.comunidadeId ? 'A sair...' : 'Sair'}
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
      <h2>Sub-Comunidades</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {subComunidades.map(s => (
        <div key={s.comunidadeId} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          
          <p><span className="text-base font-bold text-slate-800">Nome: </span>{s.nome}</p>
          <p><span className="text-base font-bold mt-1">Descrição: </span>{s.descricao}</p>
          <p><span className="text-base font-bold mt-1">Regras: </span>{s.regras}</p>
          <div className="flex gap-2 mt-4">
            <button 
                onClick={() => handleSairSubComunidade(s.comunidadeId)}
                disabled={leavingSub === s.comunidadeId} 
                className="bg-red-400 px-4 py-2 rounded-lg hover:bg-red-500 disabled:opacity-50">
                {leavingSub === s.comunidadeId ? 'A sair...' : 'Sair'}
            </button>
            <button 
                onClick={() => onOpenComunidade(s.comunidadeId)}
                className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700">
                Ver
            </button>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
};

