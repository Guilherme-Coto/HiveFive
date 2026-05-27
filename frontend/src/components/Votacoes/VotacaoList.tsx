import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { VotacaoCard } from './VotacaoCard';
import { SubcomunidadeCreate } from '../SubComunidades/SubComunidadeCreate';
import { ComunidadeCreate } from '../Comunidades/ComunidadeCreate';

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

interface Alerta {
  mensagem: string;
  tipo: 'sucesso' | 'erro';
}

interface Props {
  onCriarComunidade: (nomeComunidade: string) => void;
  onCriarEvento: (subComunidadeId: number) => void;
}


const BROWN = '#4f3119';

export const VotacaoList = ({ onCriarComunidade, onCriarEvento }: Props) => {
  const [votacoes, setVotacoes] = useState<Votacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [votando, setVotando] = useState<number | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<'todas' | 'ativas' | 'aprovadas'>('todas');
  const [filtroTipo, setFiltroTipo] = useState<string>('todas');
  const [view, setView] = useState<'lista' | 'comunidade_create' | 'subcomunidade_create'>('lista');
  const [comunidadeData, setComunidadeData] = useState<{
    votacaoId: number;
  } | null>(null);
  const [subcomunidadeData, setSubcomunidadeData] = useState<{
    nome: string;
    descricao: string;
    comunidadePaiId: number;
    comunidadePaiNome: string;
    votacaoId: number;
  } | null>(null);
  const [votacoesCriadas, setVotacoesCriadas] = useState<Set<number>>(new Set());
  const { token, userId } = useAuth();
  const [alerta, setAlerta] = useState<Alerta | null>(null);

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => setAlerta(null), 3000);
  };

  useEffect(() => {
    const saved = localStorage.getItem('votacoes_criadas');
    if (saved) {
      setVotacoesCriadas(new Set(JSON.parse(saved)));
    }
  }, []);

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
      await axios.put(`http://localhost:3000/votacao/${votacaoId}`,
        { utilizador_id: userId, voto },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      mostrarAlerta('Voto registado com sucesso!', 'sucesso');
      fetchVotacoes();
    } catch (error: any) {
      console.error('Erro ao votar:', error);
      mostrarAlerta(error.response?.data?.error || 'Erro ao registar voto.', 'erro');
    } finally {
      setVotando(null);
    }
  };

  const handleCriarComunidade = (nomeComunidade: string, votacaoId: number) => {
    const newSet = new Set(votacoesCriadas);
    newSet.add(votacaoId);
    setVotacoesCriadas(newSet);
    localStorage.setItem('votacoes_criadas', JSON.stringify(Array.from(newSet)));
    setComunidadeData({ votacaoId });
    setView('comunidade_create');
  };

  const handleCriarSubcomunidade = (nome: string, descricao: string, comunidadePaiId: number, comunidadePaiNome: string, votacaoId: number) => {
    setSubcomunidadeData({ nome, descricao, comunidadePaiId, comunidadePaiNome, votacaoId });
    setView('subcomunidade_create');
  };

  const handleComunidadeCreated = (votacaoId: number) => {
    setComunidadeData(null);
    setView('lista');
    fetchVotacoes();
  };

  const handleSubcomunidadeCreated = (votacaoId: number) => {
    const newSet = new Set(votacoesCriadas);
    newSet.add(votacaoId);
    setVotacoesCriadas(newSet);
    localStorage.setItem('votacoes_criadas', JSON.stringify(Array.from(newSet)));
    setSubcomunidadeData(null);
    setView('lista');
    fetchVotacoes();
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

  if (view === 'comunidade_create') {
    return (
      <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => {
              setComunidadeData(null);
              setView('lista');
            }}
            className="mb-4 px-4 py-2 rounded-full border-2 border-[#4f3119] text-[#4f3119] hover:bg-[#4f3119] hover:text-[#FAEAA0] transition-all"
          >
            ← Voltar para Votações
          </button>
          <ComunidadeCreate onCreated={() => handleComunidadeCreated(comunidadeData?.votacaoId || 0)} />
        </div>
      </div>
    );
  }

  if (view === 'subcomunidade_create' && subcomunidadeData) {
    return (
      <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => {
              setSubcomunidadeData(null);
              setView('lista');
            }}
            className="mb-4 px-4 py-2 rounded-full border-2 border-[#4f3119] text-[#4f3119] hover:bg-[#4f3119] hover:text-[#FAEAA0] transition-all"
          >
            ← Voltar para Votações
          </button>
          <SubcomunidadeCreate
            onCreated={() => handleSubcomunidadeCreated(subcomunidadeData.votacaoId)}
            nomeProposta={subcomunidadeData.nome}
            descricaoProposta={subcomunidadeData.descricao}
            comunidadePaiId={subcomunidadeData.comunidadePaiId}
            comunidadePaiNome={subcomunidadeData.comunidadePaiNome}
          />
        </div>
      </div>
    );
  }

  if (loading) return (
    <div className="text-center animate-pulse py-20" style={{ color: BROWN }}>
      A carregar votações...
    </div>
  );

  return (
    <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6" style={{ color: BROWN }}>Votações</h1>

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
                onCriarComunidade={handleCriarComunidade}
                onCriarSubcomunidade={handleCriarSubcomunidade}
                votacaoJaCriada={votacoesCriadas.has(v.id)}
              />
            ))}
          </div>
        )}
        
        {alerta && alerta.tipo && (
          <div className="fixed bottom-5 right-5 z-50 animate-slideUp">
            <div className={`px-6 py-4 rounded-xl shadow-md border-2 text-base font-bold flex items-center gap-3 transition-all duration-300 ${
              alerta.tipo === 'sucesso'
                ? 'bg-[#f7e9a1] border-[#4f3119] text-[#4f3119]'
                : 'bg-[#f7e9a1] border-[#cf391f] text-[#cf391f]'
            }`}>
              <span className="text-xl">{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
              {alerta.mensagem}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};