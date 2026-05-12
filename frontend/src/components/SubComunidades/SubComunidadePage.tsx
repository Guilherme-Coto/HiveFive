import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface SubComunidade {
  comunidadeId: number,
  nome: string,
  descricao: string,
  regras: string,
  comunidadePai: number
}

interface Props {
  subComunidadeId: number;
  onVoltar: () => void;
}

export const SubComunidadePage = ({ subComunidadeId, onVoltar }: Props) => {
  const [subcomunidade, setSubComunidade] = useState<SubComunidade>();
  const [loading, setLoading] = useState(true);
  //const [subcomunidadeUser, setSubComunidadeUser] = useState<number[]>([]);

  const { userId } = useAuth();

  const fetchSubComunidade = useCallback(async () => {

    if (!userId || !subComunidadeId) return;

    const token = localStorage.getItem("authToken");

    try {
      setLoading(true);
      const [subcomunidade_atual] = await Promise.all([
        axios.get(`http://localhost:3000/subcomunidade/${subComunidadeId}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        /*
        axios.get(`http://localhost:3000/utilizador/${userId}/subcomunidade`, {
          headers: { Authorization: `Bearer ${token}` }
        })
          */
      ]);

      setSubComunidade(subcomunidade_atual.data);
      //setSubComunidadeUser(subcomunidades_user.data.map((s: SubComunidade) => s.comunidadeId));
    } catch (error) {
      console.error("Erro ao carregar a comunidade: ", error);
      alert("Erro ao carregar a comunidade ou as subcomunidades");
    } finally {
      setLoading(false);
    }
  }, [subComunidadeId, userId]); 

  useEffect(() => {
    fetchSubComunidade();
  }, [fetchSubComunidade]);


  if (loading) {
    return <div className="text-center animate-pulse py-20">A carregar sub-comunidade...</div>;
  }

  if (!subcomunidade) {
    return (
      <div className="text-center py-20">
        <p>SubComunidade não encontrada.</p>
        <button onClick={onVoltar}>Voltar</button>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onVoltar}>← Voltar</button>
      <h1>Sub-Comunidade {subcomunidade.nome}</h1> 
      <p>{subcomunidade.descricao}</p>
      <p>{subcomunidade.regras}</p>
    </div>
  );
};