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

const BROWN = '#4f3119';
const BROWN_LITE = '#4f3119';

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
      // Filtrar apenas denúncias do utilizador atual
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
    <div className="text-center animate-pulse py-20" style={{ color: BROWN }}>
      A carregar denúncias...
    </div>
  );

  return (
    <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold" style={{ color: BROWN }}>As minhas Denúncias</h1>
          <button
            onClick={() => setMostrarForm(!mostrarForm)}
            className="px-4 py-2 rounded-full text-sm font-semibold border-2"
            style={{ borderColor: BROWN, color: BROWN }}
          >
            {mostrarForm ? 'Cancelar' : '+ Nova Denúncia'}
          </button>
        </div>

        {mostrarForm && <DenunciaCreate onDenunciaCriada={() => {
          setMostrarForm(false);
          fetchDenuncias();
        }} />}

        {denuncias.length === 0 ? (
          <div className="text-center py-16" style={{ color: BROWN_LITE }}>
            <p className="mt-3">Ainda não fizeste nenhuma denúncia</p>
          </div>
        ) : (
          <div className="space-y-3">
            {denuncias.map(d => (
              <div key={d.id} className="rounded-2xl p-4 border-2 bg-[#FAEAA0] border-[#4f3119]">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-semibold" style={{ color: BROWN }}>
                      {d.metadata.alvo_tipo} #{d.metadata.alvo_id}
                    </p>
                    <p className="text-sm mt-1">{d.metadata.motivo}</p>
                    <p className="text-xs mt-2 opacity-60">
                      {new Date(d.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold
                    ${d.metadata.estado === 'aberto' 
                      ? 'bg-yellow-500/20 text-yellow-700' 
                      : 'bg-green-500/20 text-green-700'}`}>
                    {d.metadata.estado === 'aberto' ? 'Aberto' : 'Fechado'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};