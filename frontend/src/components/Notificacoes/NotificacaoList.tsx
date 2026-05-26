import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { NotificacaoItem } from './NotificacaoItem';

export interface Notificacao {
  id: number;
  utilizador_id: number;
  metadata: {
    titulo: string;
    mensagem: string;
    lida: boolean;
    tipo?: string;
  };
  timestamp: string;
}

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
      const minhasNotificacoes = response.data.filter((n: Notificacao) => n.utilizador_id === userId);
      console.log('Notificações carregadas:', minhasNotificacoes);
      setNotificacoes(minhasNotificacoes);
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
    } finally {
      setLoading(false);
    }
  }, [token, userId]);

  const marcarComoLida = async (id: number) => {
    try {
      const notifAtual = notificacoes.find(n => n.id === id);
      if (!notifAtual) {
        console.log('Notificação não encontrada no estado');
        return;
      }

      console.log('notifAtual:', notifAtual);
      console.log('metadataAtual:', notifAtual.metadata);

      const metadataAtual = notifAtual.metadata;
      
      const payload = {
        utilizador_id: notifAtual.utilizador_id,
        metadata: {
          tipo: metadataAtual.tipo || "teste",
          titulo: metadataAtual.titulo || "Notificação",
          mensagem: metadataAtual.mensagem || "Sem conteúdo",
          lida: true
        }
      };
      
      console.log('Payload a enviar:', payload);

      await axios.put(`http://localhost:3000/notificacao/${id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setNotificacoes(prevNotificacoes =>
        prevNotificacoes.map(notif =>
          notif.id === id 
            ? { ...notif, metadata: { ...notif.metadata, lida: true } } 
            : notif
        )
      );
      
      console.log('Notificação marcada como lida com sucesso');
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  };

  const marcarTodasComoLidas = async () => {
    const naoLidas = notificacoes.filter(n => !n.metadata.lida);
    for (const notif of naoLidas) {
      await marcarComoLida(notif.id);
    }
  };

  useEffect(() => { fetchNotificacoes(); }, [fetchNotificacoes]);

  const notificacoesFiltradas = filtro === 'naoLidas' 
    ? notificacoes.filter(n => !n.metadata.lida) 
    : notificacoes;

  const naoLidasCount = notificacoes.filter(n => !n.metadata.lida).length;

  if (loading) return (
    <div className="text-center py-10">
      A carregar notificações...
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <button
            onClick={() => setFiltro('todas')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
              ${filtro === 'todas' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border border-[#4f3119] text-[#4f3119]'}`}
          >
            Todas ({notificacoes.length})
          </button>
          <button
            onClick={() => setFiltro('naoLidas')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
              ${filtro === 'naoLidas' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border border-[#4f3119] text-[#4f3119]'}`}
          >
            Não lidas ({naoLidasCount})
          </button>
        </div>
        {naoLidasCount > 0 && (
          <button
            onClick={marcarTodasComoLidas}
            className="text-xs px-3 py-1 rounded-full border border-[#4f3119] text-[#4f3119] hover:bg-[#4f3119] hover:text-[#FAEAA0] transition-all"
          >
            Marcar todas
          </button>
        )}
      </div>

      {notificacoesFiltradas.length === 0 ? (
        <div className="text-center py-10 text-[#4f3119]/60">
          Nenhuma notificação
        </div>
      ) : (
        <div className="space-y-2">
          {notificacoesFiltradas.map(notif => (
            <NotificacaoItem 
              key={notif.id} 
              notificacao={notif} 
              onMarcarLida={marcarComoLida} 
            />
          ))}
        </div>
      )}
    </div>
  );
};