import type { Votacao } from './VotacaoList';

const BROWN = '#4f3119';
const YELLOW = '#FAEAA0';

interface Props {
  votacao: Votacao;
  onVotar: (id: number, voto: string) => void;
  votando: number | null;
  userId: number | null;
  onCriarComunidade: (nomeComunidade: string, votacaoId: number) => void;
  onCriarSubcomunidade?: (nome: string, descricao: string, comunidadePaiId: number, comunidadePaiNome: string, votacaoId: number) => void;
  votacaoJaCriada?: boolean;
}

export const VotacaoCard = ({ votacao, onVotar, votando, userId, onCriarComunidade, onCriarSubcomunidade, votacaoJaCriada = false }: Props) => {
  const { id, metadata } = votacao;
  const jaVotou = metadata.votantes?.some((v: any) => v.utilizador_id === userId);
  const ativa = metadata.estado === 'ativa';
  const totalVotos = metadata.votos_sim + metadata.votos_nao + metadata.votos_neutros;
  const percentSim = totalVotos > 0 ? (metadata.votos_sim / totalVotos) * 100 : 0;
  const percentNao = totalVotos > 0 ? (metadata.votos_nao / totalVotos) * 100 : 0;
  const percentNeutro = totalVotos > 0 ? (metadata.votos_neutros / totalVotos) * 100 : 0;

  const getTipoLabel = () => {
    switch (metadata.tipo) {
      case 'comunidade': return 'Criação de Comunidade';
      case 'subcomunidade': return 'Criação de Subcomunidade';
      case 'moderador': return 'Eleição de Moderador';
      case 'evento': return 'Criação de Evento';
      default: return metadata.tipo;
    }
  };

  const getInfoExtra = () => {
    if (metadata.tipo === 'comunidade' && metadata.comunidade_proposta) {
      return `Comunidade proposta: ${metadata.comunidade_proposta}`;
    }
    if (metadata.tipo === 'subcomunidade' && metadata.subcomunidade_proposta) {
      return `Subcomunidade proposta: ${metadata.subcomunidade_proposta}`;
    }
    if (metadata.tipo === 'moderador') {
      return `Candidato ID: ${metadata.candidato_id}`;
    }
    if (metadata.tipo === 'evento' && metadata.evento_proposto) {
      return `Evento: ${metadata.evento_proposto}`;
    }
    return null;
  };

  const dataFim = new Date(metadata.data_fim);
  const expirada = dataFim < new Date() && metadata.estado === 'ativa';
  const comunidadePaiId = metadata.comunidade_pai_id ?? 0;
  const podeCriar = metadata.estado === 'aprovada' && !votacaoJaCriada;

  return (
    <div className="rounded-2xl p-5 border-2 bg-[#FAEAA0] border-[#4f3119] shadow-md">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs px-2 py-0.5 rounded-full bg-[#4f3119]/20">
          {getTipoLabel()}
        </span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
          ${metadata.estado === 'ativa' && !expirada ? 'bg-green-500/20 text-green-700' : ''}
          ${metadata.estado === 'aprovada' ? 'bg-blue-500/20 text-blue-700' : ''}
          ${expirada ? 'bg-red-500/20 text-red-700' : ''}
        `}>
          {expirada ? 'Expirada' : 
           metadata.estado === 'ativa' ? 'Ativa' : 
           metadata.estado === 'aprovada' ? 'Aprovada' : metadata.estado}
        </span>
      </div>

      <h3 className="text-lg font-bold mb-1" style={{ color: BROWN }}>{metadata.nome}</h3>
      <p className="text-sm mb-2 opacity-80">{metadata.descricao}</p>
      
      {getInfoExtra() && (
        <p className="text-xs mb-2 opacity-60 italic">{getInfoExtra()}</p>
      )}
      
      {totalVotos > 0 && (
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1">
            <span>Sim ({metadata.votos_sim})</span>
            <span>Não ({metadata.votos_nao})</span>
            <span>Neutro ({metadata.votos_neutros})</span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden flex">
            <div className="bg-green-500 h-full" style={{ width: `${percentSim}%` }} />
            <div className="bg-red-500 h-full" style={{ width: `${percentNao}%` }} />
            <div className="bg-gray-400 h-full" style={{ width: `${percentNeutro}%` }} />
          </div>
        </div>
      )}

      <div className="flex justify-between items-center text-xs mb-3 opacity-60">
        <span>Necessários: {metadata.total_votos_necessarios} votos</span>
        <span>Fim: {dataFim.toLocaleDateString()}</span>
      </div>

      {ativa && !expirada && !jaVotou && (
        <div className="flex gap-2">
          <button 
            onClick={() => onVotar(id, 'sim')} 
            disabled={votando === id}
            className="flex-1 py-2 rounded-full font-semibold bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 transition-all"
          >
            {votando === id ? '...' : 'Sim'}
          </button>
          <button 
            onClick={() => onVotar(id, 'nao')} 
            disabled={votando === id}
            className="flex-1 py-2 rounded-full font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-all"
          >
            {votando === id ? '...' : 'Não'}
          </button>
          <button 
            onClick={() => onVotar(id, 'neutro')} 
            disabled={votando === id}
            className="flex-1 py-2 rounded-full font-semibold bg-gray-500 text-white hover:bg-gray-600 disabled:opacity-50 transition-all"
          >
            {votando === id ? '...' : 'Neutro'}
          </button>
        </div>
      )}

      {ativa && !expirada && jaVotou && (
        <p className="text-center text-sm font-semibold text-green-700">Já votaste nesta votação</p>
      )}

      {(expirada || metadata.estado !== 'ativa') && (
        <p className="text-center text-sm opacity-60">
          {metadata.resultado === 'aprovada' ? 'Votação aprovada' : 'Votação encerrada'}
        </p>
      )}

      {metadata.tipo === 'comunidade' && podeCriar && (
        <button
          onClick={() => onCriarComunidade(metadata.comunidade_proposta ?? metadata.nome, id)}
          className="w-full mt-3 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95 hover:opacity-80"
          style={{ background: BROWN, color: YELLOW, borderColor: BROWN }}
        >
          Criar Comunidade
        </button>
      )}

      {metadata.tipo === 'subcomunidade' && podeCriar && onCriarSubcomunidade && comunidadePaiId > 0 && (
        <button
          onClick={() => onCriarSubcomunidade(
            metadata.subcomunidade_proposta ?? metadata.nome,
            metadata.descricao,
            comunidadePaiId,
            `Comunidade ${comunidadePaiId}`,
            id
          )}
          className="w-full mt-3 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95 hover:opacity-80"
          style={{ background: BROWN, color: YELLOW, borderColor: BROWN }}
        >
          Criar Subcomunidade
        </button>
      )}
      {/* Botão para criar evento — só aparece quando aprovada e do tipo evento */}
      {metadata.tipo === 'evento' && metadata.estado === 'aprovada' && (
        <button
          onClick={() => onCriarEvento(metadata.subcomunidade_id ?? 0)}
          className="w-full mt-3 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95 hover:opacity-80"
          style={{ background: BROWN, color: YELLOW, borderColor: BROWN }}>
          🐝 Criar Evento
        </button>
      )}
    </div>
  );
};