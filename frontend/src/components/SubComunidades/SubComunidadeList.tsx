import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface SubComunidade {
  comunidadeId: number;
  nome: string;
  descricao: string;
  regras: string;
  comunidadePai: number;
}

interface Props {
  comunidadeId: number;
  onVoltar: () => void;
  onOpenSubComunidade: (id: number) => void;
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

interface PopupState {
  visivel: boolean;
  id: number | null;
  nome: string;
}

//cores da página
const YELLOW = '#FAEAA0';
const BROWN  = '#4f3119';
const BROWN_LITE = '#4f3119';

const CARDS_POR_PAGINA = 6; //esta variável diz quantos cards tem por página

//Componente que lista as comunidades
export const SubComunidadeList = ({ comunidadeId, onOpenSubComunidade, onVoltar }: Props) => {
  const [subcomunidades, setSubComunidade] = useState<SubComunidade[]>([]);
  const [subcomunidadeUser, setSubComunidadeUser] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<number | null>(null);
  const [pesquisa, setPesquisa] = useState(''); // valor da barra de pesquisa
  const [pagina, setPagina] = useState(0); // página atual
  const [popup, setPopup] = useState<PopupState>({ visivel: false, id: null, nome: '' });
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };

  const { userId } = useAuth();

  const fetchSubComunidades = useCallback(async () => {
    setLoading(true);

    const token = localStorage.getItem("authToken");

    try {
      if (token){ //se estiver com o login
        const [subcomunidades, subcomunidadeUser] = await Promise.all([
            axios.get(`http://localhost:3000/comunidade/${comunidadeId}/subcomunidade`,{
                headers: { Authorization: `Bearer ${token}` }
            }),
            axios.get(`http://localhost:3000/utilizador/${userId}/subcomunidade`,{
                headers: { Authorization: `Bearer ${token}` }
            })
        ]);

        setSubComunidade(subcomunidades.data);
        setSubComunidadeUser(subcomunidadeUser.data.map((s: SubComunidade) => s.comunidadeId)); //vai buscar as sub-comunidades
      }
    } catch (error) {
      console.error('Erro ao carregar sub-comunidades:', error);
      mostrarAlerta("Erro ao carregar sub-comunidade.", "erro");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleJuntar = useCallback((comunidadeId: number) => {
    if (!userId) return;

    setJoining(comunidadeId);
    const token = localStorage.getItem("authToken");

    axios.post(`http://localhost:3000/subcomunidade/${comunidadeId}/membro`,
      { id_utilizador: userId },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(() => {
      mostrarAlerta("Entraste na sub-comunidade!", "sucesso");
      setJoining(null);
      fetchSubComunidades();
    })
    .catch(error => {
      console.error('Erro ao entrar na sub-comunidade:', error);
      mostrarAlerta("Erro ao entrar na sub-comunidade, tens de pertencer à comunidade Pai", "erro");
      setJoining(null);
    });
  }, [userId]);
  const confirmarJuntar = () => {
    if (popup.id !== null) handleJuntar(popup.id);
    setPopup({ visivel: false, id: null, nome: '' });
  };

  useEffect(() => { fetchSubComunidades(); }, [fetchSubComunidades]);
  useEffect(() => { setPagina(0); }, [pesquisa]);

  //pesquisa as subcomunidades(temporário tenho de incoporar com a rota)
  const comunidadesFiltradas = subcomunidades.filter(c =>
    c.nome.toLowerCase().includes(pesquisa.toLowerCase()) ||
    c.descricao.toLowerCase().includes(pesquisa.toLowerCase())
  );

  const usarPaginacao = subcomunidades.length >= CARDS_POR_PAGINA;

  const totalPaginas = Math.ceil(comunidadesFiltradas.length / CARDS_POR_PAGINA);
  const comunidadesPagina = usarPaginacao
    ? comunidadesFiltradas.slice(pagina * CARDS_POR_PAGINA, (pagina + 1) * CARDS_POR_PAGINA)
    : comunidadesFiltradas;

  if (loading) return (
    <div className="text-center animate-pulse py-20 text-lg font-semibold" style={{ color: BROWN }}>
      A carregar comunidades...
    </div>
  );

  return (
      <div className="w-full min-h-screen imagem-bgcolmeia px-20 py-10 text-[#4f3119]">
        
        {/* Botão voltar */}
        <div className="mb-6">
          <button
            onClick={onVoltar}
            className="flex items-center gap-2 text-sm font-bold rounded-full px-4 py-2 border-2 transition-all duration-150 hover:-translate-x-1"
            style={{ borderColor: BROWN, color: BROWN, background: YELLOW }}
          >
            Voltar
          </button>
        </div>

        {/* barra de pesquisa */}
        <div className="relative w-full max-w-md mx-auto mb-20">
        <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-base" style={{ color: BROWN_LITE }}>
        </span>
        <input
          type="text"
          placeholder="Pesquisar comunidades..."
          value={pesquisa}
          onChange={e => setPesquisa(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-full border-2 text-sm font-semibold outline-none transition-all duration-150 focus:ring-2"
          style={{
            background: YELLOW,
            borderColor: BROWN,
            color: BROWN,
            boxShadow: `2px 2px 0px ${BROWN}`,
          }}
        />
      </div>
      {/*grid com os cards das sub-comunidades*/}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {comunidadesPagina.map(c => (
          <ComunidadeCard
            key={c.comunidadeId}
            s={c}
            jaMembro={subcomunidadeUser.includes(c.comunidadeId)}
            joining={joining}
            onJuntar={() => setPopup({ visivel: true, id: c.comunidadeId, nome: c.nome })}
            onVer={onOpenSubComunidade}
          />
        ))}
      </div>
      {/*isto só vai ser usado caso esteja com as sub-comunidades necessárias para entrar em paginação*/}
      {usarPaginacao && totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-3 mt-10">
          {/*botão de retroceder uma página*/}
          <button
            onClick={() => setPagina(p => Math.max(0, p - 1))}
            disabled={pagina === 0}
            className="w-9 h-9 rounded-full border-2 font-bold text-sm transition-all duration-150 disabled:opacity-30"
            style={{ borderColor: BROWN, color: BROWN, background: 'transparent' }}
          >
            ‹
          </button>
          {/*lista das várias páginas de comunidades*/}
          {Array.from({ length: totalPaginas }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPagina(i)}
              className="w-9 h-9 rounded-full border-2 font-bold text-sm transition-all duration-150"
              style={i === pagina
                ? { background: BROWN, color: YELLOW, borderColor: BROWN }
                : { background: 'transparent', color: BROWN, borderColor: BROWN }
              }
            >
              {i + 1}
            </button>
          ))}
          {/*botão de avançar uma página*/}
          <button
            onClick={() => setPagina(p => Math.min(totalPaginas - 1, p + 1))}
            disabled={pagina === totalPaginas - 1}
            className="w-9 h-9 rounded-full border-2 font-bold text-sm transition-all duration-150 disabled:opacity-30"
            style={{ borderColor: BROWN, color: BROWN, background: 'transparent' }}
          >
            ›
          </button>
        </div>
      )}
      {/*isto aparece caso não hajam comunidades para a pesquisa*/}
      {comunidadesFiltradas.length === 0 && (
        <p className="text-center text-sm font-semibold py-10" style={{ color: BROWN_LITE }}>
          Nenhuma comunidade encontrada para "<span style={{ color: BROWN }}>{pesquisa}</span>"
        </p>
      )}
      {popup.visivel && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
        <div className="bg-[#f7e9a1] border-4 border-[#4f3119] p-0 rounded-[24px] max-w-md w-full mx-4  overflow-hidden transform scale-100 transition-all">

          {/* Cabeçalho do Popup */}
          <div className="bg-[#f8bc45] border-b-4 border-[#4f3119] py-3 text-center">
            <h3 className="font-climate text-lg md:text-xl tracking-tight text-[#4f3119] uppercase">
              Queres Entrar?
            </h3>
          </div>

            {/* Corpo do Popup */}
          <div className="p-4 text-center">
            <p className="texto md:text-lg font-medium leading-relaxed">
              Desejas juntar-te à colmeia
              <span className="block mt-2 font-bold text-xl text-[#cf391f]">
                {popup.nome}
              </span>
            </p>
          </div>

          {/* Botões */}
          <div className="p-4  flex justify-center gap-4">
            <button
              onClick={() => setPopup({ visivel: false, tipo: null, id: null, nome: '' })}
              className="px-6 py-2.5 texto font-bold text-[#4f3119] bg-[#f7e9a1] border-4 border-[#4f3119] rounded-full hover:bg-[#cf391f] hover:border-[#cf391f] hover:text-[#f7e9a1] transition-all duration-150 active:scale-95"
            >
              Não
            </button>
            <button
              onClick={confirmarJuntar}
              className="px-6 py-2.5 texto font-bold text-[#4f3119] bg-[#f7e9a1] border-4 border-[#4f3119] rounded-full hover:bg-[#53802c] hover:border-[#53802c] hover:text-[#f7e9a1] transition-all duration-150 active:scale-95"
            >
              SIM
            </button>
          </div>

        </div>
      </div>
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

//esta é a interface para os cards de cada comunidade
interface CardProps {
  s: SubComunidade;
  jaMembro: boolean;
  joining: number | null;
  onJuntar: (id: number) => void;
  onVer: (id: number) => void;
}

//esta função trata da representação em html do card
const ComunidadeCard = ({ s, jaMembro, joining, onJuntar, onVer }: CardProps) => (
  <div
    className="flex flex-col gap-2 rounded-2xl p-5 border-2 transition-transform duration-200 hover:-translate-y-1 w-full"
    style={{
      background: YELLOW,
      borderColor: BROWN,
      boxShadow: `4px 4px 0px ${BROWN}`,
    }}>

    <span className="text-xl font-bold tracking-wide" style={{ color: BROWN }}>
      {s.nome}
    </span>
    <p className="text-sm font-semibold leading-snug flex-1" style={{ color: BROWN_LITE }}>
      {s.descricao}
    </p>
    <div className="flex gap-5 mt-2">
      <button
        onClick={() => onJuntar(s.comunidadeId)}
        disabled={joining === s.comunidadeId || jaMembro}
        className="flex-1 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        style={jaMembro
          ? { background: BROWN, color: YELLOW, borderColor: BROWN }
          : { background: 'transparent', color: BROWN, borderColor: BROWN }
        }>
        {joining === s.comunidadeId ? 'A juntar...' : jaMembro ? 'Membro' : 'Juntar'}
      </button>
      <button
        onClick={() => onVer(s.comunidadeId)}
        className="flex-1 rounded-full py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95"
        style={{ background: BROWN, color: YELLOW, borderColor: BROWN }}>
        Ver
      </button>
    </div>
  </div>
);
