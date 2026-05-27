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

interface AlvoInfo {
  id: number;
  nome: string;
  tipo: string;
}

export const DenunciaList = () => {
  const [denuncias, setDenuncias] = useState<Denuncia[]>([]);
  const [alvosInfo, setAlvosInfo] = useState<Record<number, AlvoInfo>>({});
  const [loading, setLoading] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState<string>('todas');
  const { token, userId } = useAuth();

  const fetchDenuncias = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/denuncia/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const denunciasUser = response.data.filter((d: Denuncia) => d.denunciante_id === userId);
      setDenuncias(denunciasUser);
      
      // Buscar informações dos alvos
      const alvosInfoTemp: Record<number, AlvoInfo> = {};
      
      for (const denuncia of denunciasUser) {
        const alvoIdNum = parseInt(denuncia.metadata.alvo_id);
        const tipo = denuncia.metadata.alvo_tipo;
        
        if (alvosInfoTemp[alvoIdNum]) continue;
        
        try {
          if (tipo === 'utilizador') {
            const res = await axios.get(`http://localhost:3000/utilizador/${alvoIdNum}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            alvosInfoTemp[alvoIdNum] = { id: alvoIdNum, nome: res.data.nome, tipo: 'utilizador' };
          } 
          else if (tipo === 'comunidade') {
            const res = await axios.get(`http://localhost:3000/comunidade/${alvoIdNum}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            alvosInfoTemp[alvoIdNum] = { id: alvoIdNum, nome: res.data.nome, tipo: 'comunidade' };
          }
          else if (tipo === 'publicacao') {
            const res = await axios.get(`http://localhost:3000/publicacao/${alvoIdNum}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            const texto = res.data.mensagem?.substring(0, 60) || `Publicação ${alvoIdNum}`;
            alvosInfoTemp[alvoIdNum] = { id: alvoIdNum, nome: texto, tipo: 'publicacao' };
          }
          else if (tipo === 'comentario') {
            const res = await axios.get(`http://localhost:3000/comentario/${alvoIdNum}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            const texto = res.data.comentario?.substring(0, 60) || `Comentário ${alvoIdNum}`;
            alvosInfoTemp[alvoIdNum] = { id: alvoIdNum, nome: texto, tipo: 'comentario' };
          }
        } catch (e) {
          alvosInfoTemp[alvoIdNum] = { id: alvoIdNum, nome: `${tipo} #${alvoIdNum}`, tipo };
        }
      }
      setAlvosInfo(alvosInfoTemp);
    } catch (error) {
      console.error('Erro ao carregar denúncias:', error);
    } finally {
      setLoading(false);
    }
  }, [token, userId]);

  useEffect(() => { fetchDenuncias(); }, [fetchDenuncias]);

  const getAlvoDisplay = (denuncia: Denuncia) => {
    const alvoId = parseInt(denuncia.metadata.alvo_id);
    const info = alvosInfo[alvoId];
    
    if (info) {
      return info.nome;
    }
    return `${denuncia.metadata.alvo_tipo} #${denuncia.metadata.alvo_id}`;
  };

  const getAlvoIcon = (tipo: string) => {
    switch (tipo) {
      case 'utilizador': return '👤';
      case 'comunidade': return '🏠';
      case 'publicacao': return '📝';
      case 'comentario': return '💬';
      default: return '🏷️';
    }
  };

  // Filtrar denúncias por tipo
  const denunciasFiltradas = filtroTipo === 'todas' 
    ? denuncias 
    : denuncias.filter(d => d.metadata.alvo_tipo === filtroTipo);

  // Contagens por tipo
  const tipos = ['todas', 'utilizador', 'comunidade', 'publicacao', 'comentario'];
  const tiposLabels: Record<string, string> = {
    todas: 'Todas',
    utilizador: 'Utilizadores',
    comunidade: 'Comunidades',
    publicacao: 'Publicações',
    comentario: 'Comentários'
  };

  if (loading) return (
    <div className="text-center py-10">
      A carregar denúncias...
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          {tipos.map(tipo => (
            <button
              key={tipo}
              onClick={() => setFiltroTipo(tipo)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
                ${filtroTipo === tipo 
                  ? 'bg-[#4f3119] text-[#FAEAA0]' 
                  : 'border border-[#4f3119] text-[#4f3119]'}`}
            >
              {tiposLabels[tipo]} ({tipo === 'todas' ? denuncias.length : denuncias.filter(d => d.metadata.alvo_tipo === tipo).length})
            </button>
          ))}
        </div>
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

      {denunciasFiltradas.length === 0 ? (
        <div className="text-center py-10 text-[#4f3119]/60">
          Nenhuma denúncia encontrada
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
                    <span className="text-base">{getAlvoIcon(d.metadata.alvo_tipo)}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#4f3119]/20">
                      {d.metadata.alvo_tipo}
                    </span>
                    <span className="text-sm font-semibold text-[#4f3119]">
                      {getAlvoDisplay(d)}
                    </span>
                  </div>
                  <p className="text-sm mt-2" style={{ color: '#4f3119' }}>
                    <span className="font-semibold">Motivo:</span> {d.metadata.motivo}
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