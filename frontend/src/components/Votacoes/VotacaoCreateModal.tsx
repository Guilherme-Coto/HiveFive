import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
  tipo: 'comunidade' | 'subcomunidade' | 'moderador' | 'evento';
  comunidadeId?: number;
  comunidadeNome?: string;
  subcomunidadeId?: number;
}

interface Alerta {
  mensagem: string;
  tipo: 'sucesso' | 'erro';
}

interface Membro {
  id: number;
  nome: string;
  email: string;
  avatar: string;
}

const BROWN = '#4f3119';

export const VotacaoCreateModal = ({ isOpen, onClose, onCreated, tipo, comunidadeId, comunidadeNome, subcomunidadeId }: Props) => {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [totalVotos, setTotalVotos] = useState(5);
  const [nomeProposta, setNomeProposta] = useState('');
  const [candidatoId, setCandidatoId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [membros, setMembros] = useState<Membro[]>([]);
  const [loadingMembros, setLoadingMembros] = useState(false);
  const { token, userId } = useAuth();
  const [alerta, setAlerta] = useState<Alerta | null>(null);

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => setAlerta(null), 3000);
  };

  // Carregar membros quando for votação de moderador
  useEffect(() => {
    if (isOpen && tipo === 'moderador') {
      const fetchMembros = async () => {
        setLoadingMembros(true);
        try {
          let url = '';
          let moderadoresUrl = '';
          
          if (comunidadeId) {
            url = `http://localhost:3000/comunidade/${comunidadeId}/membro`;
            moderadoresUrl = `http://localhost:3000/comunidade/${comunidadeId}/moderadores`;
          } else if (subcomunidadeId) {
            url = `http://localhost:3000/subcomunidade/${subcomunidadeId}/membro`;
            moderadoresUrl = `http://localhost:3000/subcomunidade/${subcomunidadeId}/moderadores`;
          }
          
          if (url) {
            const [membrosRes, moderadoresRes, criadorRes] = await Promise.all([
              axios.get(url, { headers: { Authorization: `Bearer ${token}` } }),
              axios.get(moderadoresUrl, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: [] })),
              comunidadeId ? axios.get(`http://localhost:3000/criador/${comunidadeId}`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: [] })) : Promise.resolve({ data: [] })
            ]);
            
            const moderadoresIds = moderadoresRes.data.map((m: any) => m.id_utilizador);
            const criadorId = criadorRes.data?.[0]?.id_utilizador;
            
            const membrosData = membrosRes.data
              .map((m: any) => ({
                id: m.id_utilizador || m.utilizador?.id,
                nome: m.utilizador?.nome || m.nome,
                email: m.utilizador?.email,
                avatar: m.utilizador?.avatar
              }))
              .filter((m: any) => !moderadoresIds.includes(m.id) && m.id !== criadorId);
            
            setMembros(membrosData);
          }
        } catch (error) {
          console.error('Erro ao carregar membros:', error);
        } finally {
          setLoadingMembros(false);
        }
      };
      fetchMembros();
    }
  }, [isOpen, tipo, comunidadeId, subcomunidadeId, token, userId]);

  if (!isOpen) return null;

  const getTitulo = () => {
    switch (tipo) {
      case 'comunidade': return 'Propor Nova Comunidade';
      case 'subcomunidade': return `Propor Nova Subcomunidade em ${comunidadeNome || 'Comunidade'}`;
      case 'moderador': return `Propor Moderador para ${comunidadeNome || 'Comunidade'}`;
      case 'evento': return 'Propor Novo Evento';
      default: return 'Criar Votação';
    }
  };

  const getLabelProposta = () => {
    switch (tipo) {
      case 'comunidade': return 'Nome da Comunidade Proposta';
      case 'subcomunidade': return 'Nome da Subcomunidade Proposta';
      case 'moderador': return 'Selecione o Candidato a Moderador';
      case 'evento': return 'Nome do Evento Proposto';
      default: return 'Nome Proposto';
    }
  };

  const getDataMinima = () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const data: any = {
      tipo: tipo,
      criador_id: userId,
      nome: nome,
      descricao: descricao,
      data_fim: dataFim,
      total_votos_necessarios: totalVotos
    };

    if (tipo === 'comunidade') {
      data.comunidade_proposta = nomeProposta;
    } else if (tipo === 'subcomunidade') {
      data.comunidade_pai_id = comunidadeId;
      data.subcomunidade_proposta = nomeProposta;
    } else if (tipo === 'moderador') {
      if (comunidadeId) data.comunidade_id = comunidadeId;
      if (subcomunidadeId) data.subcomunidade_id = subcomunidadeId;
      data.candidato_id = parseInt(candidatoId);
    } else if (tipo === 'evento') {
      data.subcomunidade_id = subcomunidadeId;
      data.evento_proposto = nomeProposta;
    }

    try {
      await axios.post('http://localhost:3000/votacao/', data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      mostrarAlerta('Votação criada com sucesso!', 'sucesso');
      setTimeout(() => {
        onCreated();
        onClose();
      }, 1500);
    } catch (error: any) {
      mostrarAlerta(error.response?.data?.error || 'Erro ao criar votação.', 'erro');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#FAEAA0] rounded-2xl p-6 w-full max-w-md border-2 border-[#4f3119] max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold" style={{ color: BROWN }}>{getTitulo()}</h2>
          <button onClick={onClose} className="text-2xl font-bold">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Título da Votação</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full p-2 rounded-lg border-2 border-[#4f3119] bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Descrição</label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="w-full p-2 rounded-lg border-2 border-[#4f3119] bg-white"
              rows={3}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Data de Fim</label>
            <input
              type="date"
              value={dataFim}
              min={getDataMinima()}
              onChange={(e) => setDataFim(e.target.value)}
              className="w-full p-2 rounded-lg border-2 border-[#4f3119] bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Votos Necessários</label>
            <input
              type="number"
              value={totalVotos}
              onChange={(e) => setTotalVotos(parseInt(e.target.value))}
              className="w-full p-2 rounded-lg border-2 border-[#4f3119] bg-white"
              min={1}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">{getLabelProposta()}</label>
            {tipo === 'moderador' ? (
              loadingMembros ? (
                <div className="text-center py-2 text-sm">A carregar membros...</div>
              ) : (
                <select
                  value={candidatoId}
                  onChange={(e) => setCandidatoId(e.target.value)}
                  className="w-full p-2 rounded-lg border-2 border-[#4f3119] bg-white"
                  required
                >
                  <option value="">Selecione um membro</option>
                  {membros.map((membro) => (
                    <option key={membro.id} value={membro.id}>
                      {membro.nome} ({membro.email})
                    </option>
                  ))}
                </select>
              )
            ) : (
              <input
                type="text"
                value={nomeProposta}
                onChange={(e) => setNomeProposta(e.target.value)}
                className="w-full p-2 rounded-lg border-2 border-[#4f3119] bg-white"
                required
              />
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-full font-semibold border-2 border-[#4f3119] text-[#4f3119]">
              Cancelar
            </button>
            <button type="submit" disabled={submitting} className="flex-1 py-2 rounded-full font-semibold bg-[#4f3119] text-white disabled:opacity-50">
              {submitting ? 'A criar...' : 'Criar Votação'}
            </button>
          </div>
        </form>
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