import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export interface DenunciaRecebida {
  id: number;
  denunciante_id: number;
  metadata: {
    alvo_tipo: 'publicacao' | 'utilizador' | 'comunidade' | 'comentario';
    alvo_id: string;
    motivo: string;
    estado: 'aberto' | 'fechado';
    acao_tomada: string | null;
  };
  timestamp: string;
}

export const DenunciasRecebidas = () => {
  const [denuncias, setDenuncias] = useState<DenunciaRecebida[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<'todas' | 'aberto' | 'fechado'>('todas');
  const { token, userId } = useAuth();

  const fetchDenuncias = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/denuncia/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const denunciasContraUser = response.data.filter((d: DenunciaRecebida) => {
        return d.metadata.alvo_tipo === 'utilizador' && parseInt(d.metadata.alvo_id) === userId;
      });
      
      setDenuncias(denunciasContraUser);
    } catch (error) {
      console.error('Erro ao carregar denúncias:', error);
    } finally {
      setLoading(false);
    }
  }, [token, userId]);

  useEffect(() => { fetchDenuncias(); }, [fetchDenuncias]);

  const denunciasFiltradas = denuncias.filter(d => {
    if (filtroEstado !== 'todas' && d.metadata.estado !== filtroEstado) return false;
    return true;
  });

  const abertasCount = denuncias.filter(d => d.metadata.estado === 'aberto').length;
  const fechadasCount = denuncias.filter(d => d.metadata.estado === 'fechado').length;

  if (loading) return (
    <div className="text-center py-10">
      A carregar denúncias...
    </div>
  );

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFiltroEstado('todas')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
            ${filtroEstado === 'todas' 
              ? 'bg-[#4f3119] text-[#FAEAA0]' 
              : 'border border-[#4f3119] text-[#4f3119]'}`}
        >
          Todas ({denuncias.length})
        </button>
        <button
          onClick={() => setFiltroEstado('aberto')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
            ${filtroEstado === 'aberto' 
              ? 'bg-[#4f3119] text-[#FAEAA0]' 
              : 'border border-[#4f3119] text-[#4f3119]'}`}
        >
          Abertas ({abertasCount})
        </button>
        <button
          onClick={() => setFiltroEstado('fechado')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
            ${filtroEstado === 'fechado' 
              ? 'bg-[#4f3119] text-[#FAEAA0]' 
              : 'border border-[#4f3119] text-[#4f3119]'}`}
        >
          Fechadas ({fechadasCount})
        </button>
      </div>

      {denunciasFiltradas.length === 0 ? (
        <div className="text-center py-10 text-[#4f3119]/60">
          Nenhuma denúncia contra ti
        </div>
      ) : (
        <div className="space-y-2">
          {denunciasFiltradas.map(d => (
            <div
              key={d.id}
              className="rounded-2xl p-4 border-2 transition-all bg-[#FAEAA0] border-[#4f3119] shadow-md"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#4f3119]/20">
                      {d.metadata.alvo_tipo}
                    </span>
                    <span className="text-xs text-[#4f3119]/60">
                      ID do alvo: #{d.metadata.alvo_id}
                    </span>
                  </div>
                  <p className="text-sm" style={{ color: '#4f3119' }}>
                    <span className="font-semibold">Motivo:</span> {d.metadata.motivo}
                  </p>
                  <p className="text-xs mt-2 opacity-60">
                    Data: {new Date(d.timestamp).toLocaleString()}
                  </p>
                  {d.metadata.acao_tomada && (
                    <p className="text-xs mt-2 text-green-700">
                      Ação: {d.metadata.acao_tomada}
                    </p>
                  )}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-semibold
                  ${d.metadata.estado === 'aberto' 
                    ? 'bg-yellow-500/20 text-yellow-700' 
                    : 'bg-green-500/20 text-green-700'}`}>
                  {d.metadata.estado === 'aberto' ? 'Aberta' : 'Fechada'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};