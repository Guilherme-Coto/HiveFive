import type { Notificacao } from './NotificacaoList';

const BROWN = '#4f3119';
const BROWN_LITE = '#4f3119';

interface Props {
  notificacao: Notificacao;
  onMarcarLida: (id: number) => void;
}

export const NotificacaoItem = ({ notificacao, onMarcarLida }: Props) => {
  const id = notificacao.id;
  const titulo = notificacao.metadata?.titulo || 'Notificação';
  const mensagem = notificacao.metadata?.mensagem || 'Sem conteúdo';
  const lida = notificacao.metadata?.lida === true;
  const data = notificacao.timestamp;

  return (
    <div
      className={`rounded-2xl p-4 border-2 transition-all
        ${lida 
          ? 'bg-[#FAEAA0]/50 border-[#4f3119]/30' 
          : 'bg-[#FAEAA0] border-[#4f3119] shadow-md'}`}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="font-bold" style={{ color: BROWN }}>{titulo}</h3>
          <p className="text-sm mt-1" style={{ color: BROWN_LITE }}>{mensagem}</p>
          <p className="text-xs mt-2 opacity-60">
            {data ? new Date(data).toLocaleString() : 'Data inválida'}
          </p>
        </div>
        {!lida && (
          <button
            onClick={() => onMarcarLida(id)}
            className="text-xs px-3 py-1 rounded-full border-2"
            style={{ borderColor: BROWN, color: BROWN }}
          >
            Marcar lida
          </button>
        )}
      </div>
    </div>
  );
};