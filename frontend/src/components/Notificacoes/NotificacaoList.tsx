import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { NotificacaoItem } from './NotificacaoItem';

export interface Notificacao {
  _id: string;
  id: number;
  utilizador_id: number;
  metadata: {
    titulo?: string;
    mensagem?: string;
    tipo?: string;
    lida?: boolean;
  };
  timestamp: string;
}

const BROWN = '#4f3119';

export const NotificacaoList = () => {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState<'todas' | 'naoLidas'>('todas');
  const { token, userId } = useAuth();

  const fetchNotificacoes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/notificacao/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filtrar apenas as notificações do utilizador atual
      const notificacoesUser = response.data.filter((n: Notificacao) => n.utilizador_id === userId);
      
      setNotificacoes(notificacoesUser);
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
    } finally {
      setLoading(false);
    }
  }, [token, userId]);

  const marcarComoLida = async (id: number) => {
    try {
      await axios.put(`http://localhost:3000/notificacao/${id}`,
        { lida: true },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotificacoes(prev =>
        prev.map(n => n.id === id 
          ? { ...n, metadata: { ...n.metadata, lida: true } } 
          : n
        )
      );
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
      alert('Erro ao marcar notificação como lida');
    }
  };

  const marcarTodasComoLidas = async () => {
    const naoLidas = notificacoes.filter(n => !n.metadata?.lida);
    for (const notif of naoLidas) {
      await marcarComoLida(notif.id);
    }
  };

  useEffect(() => { fetchNotificacoes(); }, [fetchNotificacoes]);

  const notificacoesFiltradas = filtro === 'naoLidas' 
    ? notificacoes.filter(n => !n.metadata?.lida) 
    : notificacoes;

  const naoLidasCount = notificacoes.filter(n => !n.metadata?.lida).length;

  if (loading) return (
    <div className="text-center animate-pulse py-20" style={{ color: BROWN }}>
      A carregar notificações...
    </div>
  );

  return (
    <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold" style={{ color: BROWN }}>Notificações</h1>
          {naoLidasCount > 0 && (
            <button
              onClick={marcarTodasComoLidas}
              className="text-sm px-3 py-1 rounded-full border-2"
              style={{ borderColor: BROWN, color: BROWN }}
            >
              Marcar todas como lidas
            </button>
          )}
        </div>

        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setFiltro('todas')}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition-all
              ${filtro === 'todas' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border-2 border-[#4f3119] text-[#4f3119]'}`}
          >
            Todas ({notificacoes.length})
          </button>
          <button
            onClick={() => setFiltro('naoLidas')}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition-all
              ${filtro === 'naoLidas' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border-2 border-[#4f3119] text-[#4f3119]'}`}
          >
            Não lidas ({naoLidasCount})
          </button>
        </div>

        {notificacoesFiltradas.length === 0 ? (
          <div className="text-center py-16" style={{ color: BROWN }}>
            <p className="mt-3">Nenhuma notificação</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notificacoesFiltradas.map((notif, index) => (
              <NotificacaoItem 
                key={notif.id || index} 
                notificacao={notif} 
                onMarcarLida={marcarComoLida} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};