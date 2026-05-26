import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { VotacaoCard } from './VotacaoCard';

export interface Votacao {
  id: number;
  criador_id: number;
  metadata: {
    tipo: 'comunidade' | 'moderador' | 'evento' | 'subcomunidade';
    nome: string;
    descricao: string;
    estado: 'ativa' | 'aprovada' | 'rejeitada';
    data_inicio: string;
    data_fim: string;
    total_votos_necessarios: number;
    votos_sim: number;
    votos_nao: number;
    votos_neutros: number;
    votantes: { utilizador_id: number; voto: string }[];
    comunidade_proposta?: string;
    comunidade_id?: number;
    subcomunidade_id?: number;
    candidato_id?: number;
    evento_proposto?: string;
    subcomunidade_proposta?: string;
    comunidade_pai_id?: number;
    resultado?: string;
  };
  timestamp: string;
}

const BROWN = '#4f3119';

export const VotacaoList = () => {
  const [votacoes, setVotacoes] = useState<Votacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [votando, setVotando] = useState<number | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<'todas' | 'ativas' | 'aprovadas'>('todas');
  const [filtroTipo, setFiltroTipo] = useState<string>('todas');
  const { token, userId } = useAuth();

  const fetchVotacoes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/votacao/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVotacoes(response.data);
    } catch (error) {
      console.error('Erro ao carregar votações:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const votar = async (votacaoId: number, voto: string) => {
    setVotando(votacaoId);
    try {
      await axios.post(`http://localhost:3000/votacao/${votacaoId}/votar`,
        { utilizador_id: userId, voto },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Voto registado com sucesso!');
      fetchVotacoes();
    } catch (error: any) {
      console.error('Erro ao votar:', error);
      if (error.response?.data?.error) {
        alert(error.response.data.error);
      } else {
        alert('Erro ao registar voto.');
      }
    } finally {
      setVotando(null);
    }
  };

  useEffect(() => { fetchVotacoes(); }, [fetchVotacoes]);

  const tipos = ['todas', 'comunidade', 'subcomunidade', 'moderador', 'evento'];
  const tiposLabels: Record<string, string> = {
    todas: 'Todas',
    comunidade: 'Comunidades',
    subcomunidade: 'Subcomunidades',
    moderador: 'Moderadores',
    evento: 'Eventos'
  };

  const votacoesFiltradas = votacoes.filter(v => {
    if (filtroEstado !== 'todas') {
      if (filtroEstado === 'ativas' && v.metadata.estado !== 'ativa') return false;
      if (filtroEstado === 'aprovadas' && v.metadata.estado !== 'aprovada') return false;
    }
    if (filtroTipo !== 'todas' && v.metadata.tipo !== filtroTipo) return false;
    return true;
  });

  if (loading) return (
    <div className="text-center animate-pulse py-20" style={{ color: BROWN }}>
      A carregar votações...
    </div>
  );

  return (
    <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6" style={{ color: BROWN }}>Votações</h1>

        {/* Filtro por Estado */}
        <div className="flex gap-3 mb-4">
          <button
            onClick={() => setFiltroEstado('todas')}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition-all
              ${filtroEstado === 'todas' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border-2 border-[#4f3119] text-[#4f3119]'}`}
          >
            Todas ({votacoes.length})
          </button>
          <button
            onClick={() => setFiltroEstado('ativas')}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition-all
              ${filtroEstado === 'ativas' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border-2 border-[#4f3119] text-[#4f3119]'}`}
          >
            Ativas ({votacoes.filter(v => v.metadata.estado === 'ativa').length})
          </button>
          <button
            onClick={() => setFiltroEstado('aprovadas')}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition-all
              ${filtroEstado === 'aprovadas' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border-2 border-[#4f3119] text-[#4f3119]'}`}
          >
            Aprovadas ({votacoes.filter(v => v.metadata.estado === 'aprovada').length})
          </button>
        </div>

        {/* Filtro por Tipo */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tipos.map(tipo => (
            <button
              key={tipo}
              onClick={() => setFiltroTipo(tipo)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
                ${filtroTipo === tipo 
                  ? 'bg-[#4f3119] text-[#FAEAA0]' 
                  : 'border border-[#4f3119] text-[#4f3119]'}`}
            >
              {tiposLabels[tipo]} ({votacoes.filter(v => tipo === 'todas' ? true : v.metadata.tipo === tipo).length})
            </button>
          ))}
        </div>

        {votacoesFiltradas.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-5xl">🗳️</span>
            <p className="mt-3">Nenhuma votação encontrada</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {votacoesFiltradas.map(v => (
              <VotacaoCard 
                key={v.id} 
                votacao={v} 
                onVotar={votar} 
                votando={votando} 
                userId={userId} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};