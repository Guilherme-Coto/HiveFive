import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface Comunidade { 
  comunidadeId: number; 
  nome: string; 
  descricao: string; 
  regras: string;
  topico: string;
}

interface Props {
  comunidadeId: number;
  onVoltar: () => void;
}

export const ComunidadePage = ({ comunidadeId, onVoltar }: Props) => {
  const [comunidade, setComunidade] = useState<Comunidade | null>(null); 
  const [loading, setLoading] = useState(true);

  const fetchComunidade = useCallback(() => {
    setLoading(true);

    const token = localStorage.getItem("authToken");

    axios.get(`http://localhost:3000/comunidade/${comunidadeId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
    .then(response => {
      setComunidade(response.data); 
      setLoading(false);
    })
    .catch(error => {
      console.error('Erro ao carregar comunidade:', error);
      setLoading(false);
    });
  }, [comunidadeId]); 

  useEffect(() => { fetchComunidade(); }, [fetchComunidade]);

  if (loading) return <div className="text-center animate-pulse py-20">A carregar comunidade...</div>;
  if (!comunidade) return <div className="text-center py-20">Comunidade não encontrada.</div>;

  return (
    <div>
      <button onClick={onVoltar}>← Voltar</button>
      <h1>Comunidade {comunidade.nome}</h1> 
      <p>{comunidade.descricao}</p>
      <p>{comunidade.regras}</p>
    </div>
  );
};