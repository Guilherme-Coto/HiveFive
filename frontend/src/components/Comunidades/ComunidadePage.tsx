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
  comunidadeId: number;
  onVoltar: () => void;
  onOpenSubComunidade: (id: number) => void;
}

export const ComunidadePage = ({ comunidadeId, onVoltar, onOpenSubComunidade }: Props) => {
  const [comunidade, setComunidade] = useState<Comunidade | null>(null); 
  const [loading, setLoading] = useState(true);
  const [subcomunidade, setSubComunidade] = useState<SubComunidade[]>([]);
  const [joining, setJoining] = useState<number | null>(null);
  const [subcomunidadeUser, setSubComunidadeUser] = useState<number[]>([]);

  const { userId } = useAuth();

  const fetchComunidade = useCallback(async () => {
    setLoading(true);

    const token = localStorage.getItem("authToken");

    try{
      setLoading(true)      

      const [subComunidade, comunidade_atual, subcomunidades_user] = await Promise.all([
        axios.get(`http://localhost:3000/comunidade/${comunidadeId}/subcomunidade`,{
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/comunidade/${comunidadeId}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/utilizador/${userId}/subcomunidade`,{
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setComunidade(comunidade_atual.data);
      setSubComunidade(subComunidade.data);
      setSubComunidadeUser(subcomunidades_user.data.map((s: SubComunidade) => s.comunidadeId)); //vai buscar as subcomunidades

    }
    catch(error){
      console.log("Erro ao carregar a comunidade: ", error)
      alert("Erro ao carregar a comunidade ou as subcomunidades")
    }
    finally{
      setLoading(false)      
    }
  }, [comunidadeId]); 

  const handleJuntar = useCallback((comunidadeId: number) => {
    if (!userId) return;

    setJoining(comunidadeId); 
    const token = localStorage.getItem("authToken");

    axios.post(`http://localhost:3000/comunidade/${comunidadeId}/membro`, 
      { id_utilizador: userId, 
      },

      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(() => {
      alert('Entraste na comunidade!');
      setJoining(null);
      fetchComunidade();
    })
    .catch(error => {
      console.error('Erro ao entrar na comunidade:', error);
      alert('Erro ao entrar na comunidade.');
      setJoining(null);
    });
  }, [userId]);


  useEffect(() => { fetchComunidade(); }, [fetchComunidade]);

  if (loading) return <div className="text-center animate-pulse py-20">A carregar comunidade...</div>;
  if (!comunidade) return <div className="text-center py-20">Comunidade não encontrada.</div>;

  return (
    <div>
      <div>
        <button onClick={onVoltar}>← Voltar</button>
        <h1>Comunidade {comunidade.nome}</h1> 
        <p>{comunidade.descricao}</p>
        <p>{comunidade.regras}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {subcomunidade.map(s => (
        <div key={s.comunidadeId} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          
          <p><span className="text-base font-bold text-slate-800">Nome: </span>{s.nome}</p>
          <p><span className="text-base font-bold mt-1">Descrição: </span>{s.descricao}</p>
          <p><span className="text-base font-bold mt-1">Regras: </span>{s.regras}</p>
          <div className="flex gap-2 mt-4">
            <button 
                onClick={() => handleJuntar(s.comunidadeId)}
                disabled={joining === s.comunidadeId || subcomunidadeUser.includes(s.comunidadeId)} 
                className="bg-yellow-400 px-4 py-2 rounded-lg hover:bg-yellow-500 disabled:opacity-50">
                {joining === s.comunidadeId ? 'A juntar...' : 'Juntar'}
            </button>
            <button 
                onClick={() => onOpenSubComunidade(s.comunidadeId)}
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