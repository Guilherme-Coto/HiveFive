import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { DenunciaCreate } from './DenunciaCreate';

export interface Denuncia {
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

export const DenunciaList = () => {
  const [denuncias, setDenuncias] = useState<Denuncia[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const { token, userId } = useAuth();

  const fetchDenuncias = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/denuncia/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const denunciasUser = response.data.filter((d: Denuncia) => d.denunciante_id === userId);
      setDenuncias(denunciasUser);
    } catch (error) {
      console.error('Erro ao carregar denúncias:', error);
    } finally {
      setLoading(false);
    }
  }, [token, userId]);

  useEffect(() => { fetchDenuncias(); }, [fetchDenuncias]);

  if (loading) return (
    <div className="text-center py-10">
      A carregar denúncias...
    </div>
  );

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="text-xs px-3 py-1 rounded-full border border-[#4f3119] text-[#4f3119] hover:bg-[#4f3119] hover:text-[#FAEAA0] transition-all"
        >
          {mostrarForm ? 'Cancelar' : '+ Nova Denúncia'}
        </button>
      </div>

      {mostrarForm && <DenunciaCreate onDenunciaCriada={() => {
        setMostrarForm(false);
        fetchDenuncias();
      }} />}

      {denuncias.length === 0 ? (
        <div className="text-center py-10 text-[#4f3119]/60">
          Nenhuma denúncia encontrada
        </div>
      ) : (
        <div className="space-y-2">
          {denuncias.map(d => (
            <div
              key={d.id}
              className={`rounded-2xl p-4 border-2 transition-all bg-[#FAEAA0] border-[#4f3119] shadow-md`}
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
                    {d.metadata.motivo}
                  </p>
                  <p className="text-xs mt-2 opacity-60">
                    {new Date(d.timestamp).toLocaleString()}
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