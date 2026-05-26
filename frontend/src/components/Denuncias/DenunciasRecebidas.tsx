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

const BROWN = '#4f3119';
const BROWN_LITE = '#4f3119';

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
      
      // Filtrar denúncias onde o alvo é o utilizador atual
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

  if (loading) return (
    <div className="text-center animate-pulse py-20" style={{ color: BROWN }}>
      A carregar denúncias...
    </div>
  );

  return (
    <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold" style={{ color: BROWN }}>Denúncias Contra Mim</h1>
          <p className="text-sm opacity-60">Denúncias que foram feitas contra o teu perfil</p>
        </div>

        {/* Filtro por estado */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFiltroEstado('todas')}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition-all
              ${filtroEstado === 'todas' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border-2 border-[#4f3119] text-[#4f3119]'}`}
          >
            Todas ({denuncias.length})
          </button>
          <button
            onClick={() => setFiltroEstado('aberto')}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition-all
              ${filtroEstado === 'aberto' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border-2 border-[#4f3119] text-[#4f3119]'}`}
          >
            Abertas ({denuncias.filter(d => d.metadata.estado === 'aberto').length})
          </button>
          <button
            onClick={() => setFiltroEstado('fechado')}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition-all
              ${filtroEstado === 'fechado' 
                ? 'bg-[#4f3119] text-[#FAEAA0]' 
                : 'border-2 border-[#4f3119] text-[#4f3119]'}`}
          >
            Fechadas ({denuncias.filter(d => d.metadata.estado === 'fechado').length})
          </button>
        </div>

        {denunciasFiltradas.length === 0 ? (
          <div className="text-center py-16" style={{ color: BROWN_LITE }}>
            <span className="text-5xl">🏷️</span>
            <p className="mt-3">Não tens denúncias contra ti</p>
            <p className="text-sm opacity-60 mt-2">Continua a seguir as regras da comunidade!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {denunciasFiltradas.map(d => (
              <div key={d.id} className="rounded-2xl p-5 border-2 bg-[#FAEAA0] border-[#4f3119] shadow-md">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`text-xs px-3 py-1 rounded-full font-semibold
                        ${d.metadata.estado === 'aberto' 
                          ? 'bg-yellow-500/20 text-yellow-700' 
                          : 'bg-green-500/20 text-green-700'}`}>
                        {d.metadata.estado === 'aberto' ? 'Aberta' : 'Fechada'}
                      </span>
                      <span className="text-xs px-3 py-1 rounded-full bg-[#4f3119]/20">
                        ID: #{d.id}
                      </span>
                    </div>
                    
                    <p className="text-sm mt-2">
                      <span className="font-semibold">Motivo:</span> {d.metadata.motivo}
                    </p>
                    
                    <p className="text-xs mt-2 opacity-60">
                      Data: {new Date(d.timestamp).toLocaleString()}
                    </p>
                    
                    {d.metadata.acao_tomada && (
                      <p className="text-xs mt-2 text-green-700">
                        Ação tomada: {d.metadata.acao_tomada}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};