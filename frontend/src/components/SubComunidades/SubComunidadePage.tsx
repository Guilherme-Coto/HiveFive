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
  const [subcomunidade, setSubComunidade] = useState<SubComunidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [subcomunidadeUser, setSubComunidadeUser] = useState<number[]>([]);

  const { userId } = useAuth();

  if (loading) return <div className="text-center animate-pulse py-20">A carregar sub-comunidade...</div>;

  const fetchSubComunidade = useCallback(async () => {
    setLoading(true);

    const token = localStorage.getItem("authToken");

    try{
      setLoading(true)      

      const [subcomunidade_atual, subcomunidades_user] = await Promise.all([
        axios.get(`http://localhost:3000/subcomunidade/${subComunidadeId}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/utilizador/${userId}/subcomunidade`,{
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setSubComunidade(subcomunidade_atual.data);
      setSubComunidadeUser(subcomunidades_user.data.map((s: SubComunidade) => s.comunidadeId)); //vai buscar as subcomunidades

    }
    catch(error){
      console.log("Erro ao carregar a comunidade: ", error)
      alert("Erro ao carregar a comunidade ou as subcomunidades")
    }
    finally{
      setLoading(false)      
    }
  }, [subComunidadeId]); 


  return (
    <div>
     
    </div>
  );
};