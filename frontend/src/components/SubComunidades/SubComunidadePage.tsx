import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { VotacaoCreateModal } from '../Votacoes/VotacaoCreateModal';
import { PublicacaoCreate } from '../Publicacoes/PublicacaoCreate';
import { PublicacaoList } from '../Publicacoes/PublicacaoList';

interface SubComunidade {
  comunidadeId: number,
  nome: string,
  descricao: string,
  regras: string,
  comunidadePai: number
}

interface Props {
  subComunidadeId: number;
  onOpenEvento: (id: number) => void;
  onVoltar: () => void;
  setView: (view: string) => void;
  setPerfilUtilizadorId: (id: number) => void;
}

interface Membro {
  id: number;
  nome: string;
  email: string;
  avatar: string;
}

interface Evento {
  id: number;
  nome: string;
  status: string;
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

const YELLOW   = '#FAEAA0';
const BROWN    = '#4f3119';
const YELLOW_2 = '#F5D96B';

type tabLateral = 'info' | 'membros' | 'eventos';

export const SubComunidadePage = ({ subComunidadeId, onVoltar, onOpenEvento, setView, setPerfilUtilizadorId }: Props) => {
  const [subcomunidade, setSubComunidade] = useState<SubComunidade>();
  const [membros, setMembros] = useState<Membro[] | []>([]);
  const [criadorId, setCriadorId] = useState<number | null>(null);
  const [moderadoresIds, setModeradoresIds] = useState<number[]>([]);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabLateral, setTabLateral] = useState<tabLateral>('info'); 
  const [mostrarModalEvento, setMostrarModalEvento] = useState(false);
  const [mostrarModalModerador, setMostrarModalModerador] = useState(false);
  const [mostrarFormPublicacao, setMostrarFormPublicacao] = useState(false);
  const [refreshPublicacoes, setRefreshPublicacoes] = useState(0);
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };
  const { userId } = useAuth();

  console.log("ID da subcomunidade", subComunidadeId);

  const fetchSubComunidade = useCallback(async () => {
    if (!userId || !subComunidadeId) return;

    const token = localStorage.getItem("authToken");

    try {
      setLoading(true);
      const [subcomunidade_atual, membros, eventos, criador, moderadores] = await Promise.all([
        axios.get(`http://localhost:3000/subcomunidade/${subComunidadeId}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/subcomunidade/${subComunidadeId}/membro`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/subcomunidade/${subComunidadeId}/evento`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/criador/${subComunidadeId}`, {
            headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/subcomunidade/${subComunidadeId}/moderadores`, {
            headers: { Authorization: `Bearer ${token}`}
            }),
      ]);
      setSubComunidade(subcomunidade_atual.data);
      setMembros(membros.data.map((m: any) => ({
          id: m.id_utilizador || m.user?.id_utilizador || m.utilizador?.id, // Garante que apanha o ID correto
          nome: m.utilizador.nome,
          email: m.utilizador.email,
          avatar: m.utilizador.avatar
        })));
      if (criador.data && criador.data.length > 0) {
        setCriadorId(criador.data[0].id_utilizador);
        }
      if (moderadores && moderadores.data && moderadores.data.length > 0) {
        const ids = moderadores.data.map((mod: any) => mod.id_utilizador);
        setModeradoresIds(ids);
      } else {
        setModeradoresIds([]);
      }
      setEventos(eventos.data);
    } catch (error) {
      console.error("Erro ao carregar a subcomunidade: ", error);
      mostrarAlerta("Erro ao carregar a subcomunidade", "erro");
    } finally {
      setLoading(false);
    }
  }, [subComunidadeId, userId]); 

  useEffect(() => {
    fetchSubComunidade();
  }, [fetchSubComunidade]);

  if (loading) {
    return <div className="text-center animate-pulse py-20">A carregar sub-comunidade...</div>;
  }

  if (!subcomunidade) {
    return (
      <div className="text-center py-20">
        <p>SubComunidade não encontrada.</p>
        <button onClick={onVoltar}>Voltar</button>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
      <div className="flex items-center gap-3 mb-8 flex-wrap">
        <button
          onClick={onVoltar}
          className="flex items-center gap-2 text-sm font-bold rounded-full px-4 py-2 border-2 transition-all duration-150 hover:-translate-x-1"
          style={{ borderColor: BROWN, color: BROWN, background: YELLOW }}
        >
          Voltar
        </button>

        <button
          onClick={() => setMostrarModalEvento(true)}
          className="flex items-center gap-2 text-sm font-bold rounded-full px-4 py-2 border-2 transition-all duration-150 hover:-translate-y-0.5"
          style={{ borderColor: BROWN, color: BROWN, background: YELLOW }}
        >
          Propor Novo Evento
        </button>

        <button
          onClick={() => setMostrarModalModerador(true)}
          className="flex items-center gap-2 text-sm font-bold rounded-full px-4 py-2 border-2 transition-all duration-150 hover:-translate-y-0.5"
          style={{ borderColor: BROWN, color: BROWN, background: YELLOW }}
        >
          Propor Moderador
        </button>
      </div>

      <div className="flex gap-6 items-start">
        <div className="flex flex-col gap-5 flex-1 min-w-0">
          <div
            className="rounded-2xl p-6 border-2"
            style={{ background: YELLOW, borderColor: BROWN, boxShadow: `4px 4px 0px ${BROWN}` }}>
            <h1 className="text-center text-2xl font-bold mb-1" style={{ color: BROWN }}>Bem vindo à {subcomunidade.nome}</h1>
          </div>

          <button
            onClick={() => setMostrarFormPublicacao(!mostrarFormPublicacao)}
            className="w-full rounded-2xl border-2 border-dashed py-4 text-sm font-bold transition-all duration-150 hover:opacity-80 active:scale-95"
            style={{ borderColor: BROWN, color: BROWN, background: `${YELLOW}88` }}
          >
            {mostrarFormPublicacao ? "Cancelar" : "+ Adicionar publicação"}
          </button>

          {mostrarFormPublicacao && (
            <PublicacaoCreate
              subComunidadeId={subComunidadeId}
              onCreated={() => {
                setMostrarFormPublicacao(false);
                setRefreshPublicacoes((v) => v + 1);
              }}
            />
          )}

          <PublicacaoList
            subComunidadeId={subComunidadeId}
            refreshKey={refreshPublicacoes}
          />
        </div>

        <div
          className="w-80 shrink-0 rounded-2xl border-2 overflow-hidden"
          style={{ background: YELLOW, borderColor: BROWN, boxShadow: `4px 4px 0px ${BROWN}` }}>
          <div className="grid grid-cols-3 border-b-2" style={{ borderColor: BROWN }}>
            <button
              onClick={() => setTabLateral('info')}
              className="py-3 text-sm font-bold transition-all duration-150"
              style={tabLateral === 'info'
                ? { background: BROWN, color: YELLOW }
                : { background: 'transparent', color: BROWN }
              }>
              Info
            </button>
            <button
              onClick={() => setTabLateral('membros')}
              className="py-3 text-sm font-bold border-x-2 transition-all duration-150"
              style={tabLateral === 'membros'
                ? { background: BROWN, color: YELLOW, borderColor: BROWN }
                : { background: 'transparent', color: BROWN, borderColor: BROWN }
              }>
              Membros
            </button>
            <button
              onClick={() => setTabLateral('eventos')}
              className="py-3 text-sm font-bold transition-all duration-150"
              style={tabLateral === 'eventos'
                ? { background: BROWN, color: YELLOW }
                : { background: 'transparent', color: BROWN }
              }>
              Eventos
            </button>
          </div>

          <div className="p-4 flex flex-col gap-3">
            {tabLateral === 'info' && (
              <>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: BROWN }}>
                  Sobre
                </p>
                <p className="text-sm font-semibold leading-snug" style={{ color: BROWN }}>
                  {subcomunidade.descricao}
                </p>
                <div className="border-t pt-3 mt-1" style={{ borderColor: `${BROWN}44` }}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: BROWN }}>
                    Regras
                  </p>
                  <p className="text-sm font-semibold leading-snug" style={{ color: BROWN }}>
                    {subcomunidade.regras}
                  </p>
                </div>
              </>
            )}

            {tabLateral === 'membros' && (
              <>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: BROWN }}>
                  Membros ({membros.length})
                </p>
                {membros.length === 0 && (
                  <p className="text-sm font-semibold text-center py-6" style={{ color: BROWN }}>
                    Sem membros ainda.
                  </p>
                )}
                {membros.map(m => {
                  const isCriador = m.id === criadorId;
                  const isModerador = moderadoresIds.includes(m.id);

                  return (
                    <div key={m.id} onClick={() => {
                          setPerfilUtilizadorId({ id: m.id, nome: m.nome, avatar: m.avatar });
                          setView('perfil_membro');
                        }}
                      className="flex items-center gap-3 py-2 border-b last:border-0 cursor-pointer hover:bg-[#4f3119]/5 px-2 rounded-lg transition-colors"
                      style={{ borderColor: `${BROWN}22` }}
                    ><div
                        className="w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 overflow-hidden"
                        style={{ borderColor: BROWN, background: YELLOW_2 }}>
                        {m.avatar ? (
                            <img
                              src={`http://localhost:3000${m.avatar.startsWith('/') ? '' : '/'}${m.avatar}`}
                              alt={m.nome}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement?.querySelector('span')?.classList.remove('hidden');
                              }}
                            />
                          ) : (
                            <span className="text-xs font-bold" style={{ color: BROWN }}>
                              {m.nome.charAt(0).toUpperCase()}
                            </span>
                          )}
                      </div>

                      {/* Contentor para alinhar o nome e o ícone na mesma linha */}
                      <div className="flex items-center gap-1.5 min-w-0 justify-between w-full">
                        <span className="text-sm font-semibold truncate w-full" style={{ color: BROWN }}>
                          {m.nome}
                        </span>

                        {isCriador && (
                          <img
                              src="../../apicultor.png"
                              alt="Criador"
                              title="Criador da Comunidade"
                              className="w-6 h-6 shrink-0  ml-auto"
                            />
                        )}
                        {isModerador && (
                          <img
                              src="../../coroa.png"
                              alt="Moderador"
                              title="Moderador da Comunidade"
                              className="w-6 h-6 shrink-0  ml-auto"
                            />
                        )}
                      </div>
                    </div>
                  );
                })}

              </>
            )}

            {tabLateral === 'eventos' && (
              <>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: BROWN }}>
                  Eventos ({eventos.length})
                </p>
                {eventos.length === 0 && (
                  <p className="text-sm font-semibold text-center py-6" style={{ color: BROWN }}>
                    Sem eventos ainda.
                  </p>
                )}
                {eventos.map(e => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 border-2"
                    style={{ borderColor: BROWN, background: `${YELLOW_2}88` }}>
                    <span className="text-sm font-semibold truncate" style={{ color: BROWN }}>{e.nome}</span>
                    <button onClick={() => onOpenEvento(e.id)}
                      className="shrink-0 text-xs font-bold rounded-full px-3 py-1 border-2 transition-all duration-150 hover:opacity-80 active:scale-95"
                      style={{ borderColor: BROWN, color: YELLOW, background: BROWN }}>
                      Ver
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {mostrarModalEvento && (
        <VotacaoCreateModal
          isOpen={mostrarModalEvento}
          onClose={() => setMostrarModalEvento(false)}
          onCreated={() => setMostrarModalEvento(false)}
          tipo="evento"
          subcomunidadeId={subComunidadeId}
        />
      )}

      {mostrarModalModerador && (
        <VotacaoCreateModal
          isOpen={mostrarModalModerador}
          onClose={() => setMostrarModalModerador(false)}
          onCreated={() => setMostrarModalModerador(false)}
          tipo="moderador"
          subcomunidadeId={subComunidadeId}
        />
      )}
      {/* Alerta */}
      {alerta.tipo && (
        <div className="fixed bottom-5 right-5 z-50 animate-slideUp">
          <div className={`px-6 py-4 rounded-2xl border-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] font-black flex items-center gap-3 transition-all ${
            alerta.tipo === 'sucesso' ? 'bg-[#f7e9a1] border-[#4f3119] text-[#4f3119]' : 'bg-[#f7e9a1] border-[#cf391f] text-[#cf391f]'
          }`}>
            <span className="text-xl">{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
            {alerta.mensagem}
          </div>
        </div>
      )}
    </div>
  );
};