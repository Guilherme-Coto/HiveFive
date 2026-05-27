import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface Comunidade { 
  comunidadeId: number; 
  nome: string; 
  descricao: string; 
  regras: string;
  topico: string;
}

interface SubComunidade {
  comunidadeId: number,
  nome: string,
  descricao: string,
  regras: string,
  comunidadePai: number
}

interface Props {
  onOpenComunidade: (id: number) => void;
  onOpenSubComunidade: (id: number) => void;
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

interface PopupState {
  visivel: boolean;
  tipo: 'comunidade' | 'subcomunidade' | null;
  id: number | null;
  nome: string;
}

const YELLOW   = '#FAEAA0';
const BROWN    = '#4f3119';
const YELLOW_2 = '#f8bc45';
const RED      = '#cf391f';

//Componente que lista as comunidades
export const ComunidadeUserList = ({ onOpenComunidade, onOpenSubComunidade }: Props) => {
  const [comunidades, setComunidades] = useState<Comunidade[]>([]);
  const [subComunidades, setSubComunidades] = useState<SubComunidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [leavingSub, setLeavingSub] = useState<number | null>(null);

  const [popup, setPopup] = useState<PopupState>({ visivel: false, tipo: null, id: null, nome: '' });
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const { userId } = useAuth();

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };

  const fetchComunidades = useCallback(async () => {
    setLoading(true);

    try{
      const token = localStorage.getItem("authToken");
      const [comunidades, subcomunidades] = await Promise.all([
        axios.get(`http://localhost:3000/utilizador/${userId}/comunidade`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://localhost:3000/utilizador/${userId}/subcomunidade`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setComunidades(comunidades.data)
      setSubComunidades(subcomunidades.data)
    }
    catch(error){
      console.error('Erro ao carregar comunidades:', error);
      mostrarAlerta("Erro ao carregar as tuas comunidades.", "erro");
    }
    finally{
      setLoading(false);
    }

  }, []);

  const handleSair = useCallback((comunidadeId: number) => {
    if (!userId) return;

    setLeaving(comunidadeId); 
    const token = localStorage.getItem("authToken");

      axios.delete(`http://localhost:3000/comunidade/${comunidadeId}/membro`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { 
          id_utilizador: userId, 
        }
      })
    .then(() => {
      mostrarAlerta('Saíste da comunidade com sucesso! 🐝', 'sucesso');
      setLeaving(null);
      fetchComunidades();
    })
    .catch(error => {
      console.error('Erro ao sair da comunidade:', error);
      mostrarAlerta('Erro ao tentar sair da comunidade.', 'erro');
      setLeaving(null);
    });
  }, [userId]);

  const handleSairSubComunidade = useCallback((comunidadeId: number) => {
    if (!userId) return;

    setLeavingSub(comunidadeId); 
    const token = localStorage.getItem("authToken");

      axios.delete(`http://localhost:3000/subcomunidade/${comunidadeId}/membro`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { 
          id_utilizador: userId, 
        }
      })
    .then(() => {
      mostrarAlerta('Saíste da sub-comunidade com sucesso! 🐝', 'sucesso');
      setLeaving(null);
      fetchComunidades();
    })
    .catch(error => {
      console.error('Erro ao sair da subcomunidade:', error);
      mostrarAlerta('Erro ao tentar sair da subcomunidade.', 'erro');
      setLeavingSub(null);
    });
  }, [userId]);

  const confirmarSair = () => {
    if (popup.id === null) return;

    if (popup.tipo === 'comunidade') {
      handleSair(popup.id);
    } else if (popup.tipo === 'subcomunidade') {
      handleSairSubComunidade(popup.id);
    }

    setPopup({ visivel: false, tipo: null, id: null, nome: '' });
  };

  useEffect(() => { fetchComunidades(); }, [fetchComunidades]);

  if (loading) return (
    <div className="text-center animate-pulse py-20 text-lg font-semibold" style={{ color: BROWN }}>
      A carregar comunidades...
    </div>
  );

  return (
    <div className="w-full min-h-screen imagem-bgcolmeia px-16 py-10">

      {/*Comunidades*/}
      <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: BROWN }}>
        As tuas comunidades ({comunidades.length})
      </p>
      {comunidades.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 opacity-60">
          <span className="text-4xl">🐝</span>
          <p className="text-sm font-semibold" style={{ color: BROWN }}>Ainda não és membro de nenhuma comunidade.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {comunidades.map(c => (
            <div
              key={c.comunidadeId}
              className="flex flex-col gap-2 rounded-2xl p-5 border-2 transition-transform duration-150 hover:-translate-y-1 w-full"
              style={{ background: YELLOW, borderColor: BROWN, boxShadow: `4px 4px 0px ${BROWN}` }}
            >
              <span className="text-xl font-bold tracking-wide" style={{ color: BROWN }}>{c.nome}</span>
              <p className="text-sm font-semibold leading-snug flex-1" style={{ color: BROWN }}>{c.descricao}</p>
              <div className="flex gap-3 mt-3">
                <button
                  onClick={() => setPopup({ visivel: true, tipo: 'comunidade', id: c.comunidadeId, nome: c.nome })}
                  disabled={leaving === c.comunidadeId}
                  className="flex-1 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: 'transparent', color: RED, borderColor: RED }}
                >
                  {leaving === c.comunidadeId ? 'A sair...' : 'Sair'}
                </button>
                <button
                  onClick={() => onOpenComunidade(c.comunidadeId)}
                  className="flex-1 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95"
                  style={{ background: BROWN, color: YELLOW, borderColor: BROWN }}
                >
                  Ver
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/*SubComunidades*/}
      <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: BROWN }}>
        As tuas sub-comunidades ({subComunidades.length})
      </p>
      {subComunidades.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 opacity-60">
          <span className="text-4xl">🐝</span>
          <p className="text-sm font-semibold" style={{ color: BROWN }}>Ainda não és membro de nenhuma sub-comunidade.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subComunidades.map(s => (
            <div
              key={s.comunidadeId}
              className="flex flex-col gap-2 rounded-2xl p-5 border-2 transition-transform duration-150 hover:-translate-y-1 w-full"
              style={{ background: YELLOW, borderColor: BROWN, boxShadow: `4px 4px 0px ${BROWN}` }}
            >
              <span className="text-xl font-bold tracking-wide" style={{ color: BROWN }}>{s.nome}</span>
              <p className="text-sm font-semibold leading-snug flex-1" style={{ color: BROWN }}>{s.descricao}</p>
              <div className="flex gap-3 mt-3">
                <button
                  onClick={() => setPopup({ visivel: true, tipo: 'subcomunidade', id: s.comunidadeId, nome: s.nome })}
                  disabled={leavingSub === s.comunidadeId}
                  className="flex-1 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: 'transparent', color: RED, borderColor: RED }}
                >
                  {leavingSub === s.comunidadeId ? 'A sair...' : 'Sair'}
                </button>
                {/* abre subcomunidade*/}
                <button
                  onClick={() => onOpenSubComunidade(s.comunidadeId)}
                  className="flex-1 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95"
                  style={{ background: BROWN, color: YELLOW, borderColor: BROWN }}
                >
                  Ver
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Popup de confirmação ── */}
      {popup.visivel && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
          <div className="border-4 rounded-[24px] max-w-md w-full mx-4 overflow-hidden transform scale-100 transition-all"
            style={{ background: YELLOW, borderColor: BROWN }}>

            {/* Cabeçalho do Popup */}
            <div className="border-b-4 py-3 text-center" style={{ background: YELLOW_2, borderColor: BROWN }}>
              <h3 className="font-climate text-lg md:text-xl tracking-tight uppercase" style={{ color: BROWN }}>
                TENS A CERTEZA?
              </h3>
            </div>

            {/* Corpo do Popup */}
            <div className="p-4 text-center">
              <p className="texto md:text-lg font-medium leading-relaxed" style={{ color: BROWN }}>
                Desejas mesmo abandonar a colmeia...
                <span className="block mt-2 font-bold text-xl" style={{ color: RED }}>
                  {popup.nome}
                </span>
              </p>
            </div>

            {/* Botões */}
            <div className="p-4 flex justify-center gap-4">
              <button
                onClick={() => setPopup({ visivel: false, tipo: null, id: null, nome: '' })}
                className="px-6 py-2.5 texto font-bold rounded-full border-4 transition-all duration-150 active:scale-95"
                style={{ color: BROWN, background: YELLOW, borderColor: BROWN }}
              >
                CANCELAR
              </button>
              <button
                onClick={confirmarSair}
                className="px-6 py-2.5 texto font-bold rounded-full border-4 transition-all duration-150 active:scale-95"
                style={{ color: BROWN, background: YELLOW, borderColor: RED }}
              >
                SIM, QUERO SAIR
              </button>
            </div>
          </div>
        </div>
      )}

      {alerta.tipo && (
        <div className="fixed bottom-5 right-5 z-50 animate-slideUp">
          <div className={`px-6 py-4 rounded-xl shadow-md border-2 text-base font-bold flex items-center gap-3 transition-all duration-300`}
            style={{
              background: YELLOW,
              borderColor: alerta.tipo === 'sucesso' ? BROWN : RED,
              color: alerta.tipo === 'sucesso' ? BROWN : RED,
            }}>
            <span className="text-xl">{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
            {alerta.mensagem}
          </div>
        </div>
      )}
    </div>
  );
};
