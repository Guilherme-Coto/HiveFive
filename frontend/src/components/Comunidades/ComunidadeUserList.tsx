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
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

//Componente que lista as comunidades
export const ComunidadeUserList = ({ onOpenComunidade }: Props) => {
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

  if (loading) return <div className="text-center animate-pulse py-20">A carregar comunidades...</div>;

  return (
    <div>
      <h1>Todas as comunidades do utilizador</h1>
      <h2>Comunidades</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {comunidades.map(c => (
        <div key={c.comunidadeId} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          
          <p><span className="text-base font-bold text-slate-800">Nome: </span>{c.nome}</p>
          <p><span className="text-base font-bold mt-1">Descrição: </span>{c.descricao}</p>
          <p><span className="text-base font-bold mt-1">Regras: </span>{c.regras}</p>
          <div className="flex gap-2 mt-4">
            <button 
                onClick={() => setPopup({ visivel: true, tipo: 'comunidade', id: c.comunidadeId, nome: c.nome })}
                disabled={leaving === c.comunidadeId} 
                className="bg-red-400 px-4 py-2 rounded-lg hover:bg-red-500 disabled:opacity-50">
                {leaving === c.comunidadeId ? 'A sair...' : 'Sair'}
            </button>
            <button 
                onClick={() => onOpenComunidade(c.comunidadeId)}
                className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700">
                Ver
            </button>
          </div>
        </div>
      ))}
      </div>
      <h2>Sub-Comunidades</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {subComunidades.map(s => (
        <div key={s.comunidadeId} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          
          <p><span className="text-base font-bold text-slate-800">Nome: </span>{s.nome}</p>
          <p><span className="text-base font-bold mt-1">Descrição: </span>{s.descricao}</p>
          <p><span className="text-base font-bold mt-1">Regras: </span>{s.regras}</p>
          <div className="flex gap-2 mt-4">
            <button 
                onClick={() => setPopup({ visivel: true, tipo: 'subcomunidade', id: s.comunidadeId, nome: s.nome })}
                disabled={leavingSub === s.comunidadeId} 
                className="bg-red-400 px-4 py-2 rounded-lg hover:bg-red-500 disabled:opacity-50">
                {leavingSub === s.comunidadeId ? 'A sair...' : 'Sair'}
            </button>
            <button 
                onClick={() => onOpenComunidade(s.comunidadeId)}
                className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700">
                Ver
            </button>
          </div>
        </div>
      ))}
      </div>
    {popup.visivel && (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
        <div className="bg-[#f7e9a1] border-4 border-[#4f3119] p-0 rounded-[24px] max-w-md w-full mx-4  overflow-hidden transform scale-100 transition-all">

          {/* Cabeçalho do Popup */}
          <div className="bg-[#f8bc45] border-b-4 border-[#4f3119] py-3 text-center">
            <h3 className="font-climate text-lg md:text-xl tracking-tight text-[#4f3119] uppercase">
              TENS A CERTEZA?
            </h3>
          </div>

          {/* Corpo do Popup */}
          <div className="p-4 text-center">
            <p className="texto md:text-lg font-medium leading-relaxed">
              Desejas mesmo abandonar a colmeia...
              <span className="block mt-2 font-bold text-xl text-[#cf391f]">
                {popup.nome}
              </span>
            </p>
          </div>

          {/* Botões */}
          <div className="p-4  flex justify-center gap-4">
            <button
              onClick={() => setPopup({ visivel: false, tipo: null, id: null, nome: '' })}
              className="px-6 py-2.5 texto font-bold text-[#4f3119] bg-[#f7e9a1] border-4 border-[#4f3119] rounded-full hover:bg-[#4f3119] hover:text-[#f7e9a1] transition-all duration-150 active:scale-95"
            >
              CANCELAR
            </button>
            <button
              onClick={confirmarSair}
              className="px-6 py-2.5 texto font-bold text-[#4f3119] bg-[#f7e9a1] border-4 border-[#4f3119] rounded-full hover:bg-[#cf391f] hover:border-[#cf391f] hover:text-[#f7e9a1] transition-all duration-150 active:scale-95"
            >
              SIM, QUERO SAIR
            </button>
          </div>

        </div>
      </div>
    )}

      {alerta.tipo && (
          <div className="fixed bottom-5 right-5 z-50 animate-slideUp">
            <div className={`px-6 py-4 rounded-xl shadow-md border-2 text-base font-bold flex items-center gap-3 transition-all duration-300 ${
              alerta.tipo === 'sucesso'
                ? 'bg-[#f7e9a1] border-[#4f3119] text-[#4f3119]'
                : 'bg-[#f7e9a1] border-[#cf391f] text-[#cf391f]'
            }`}>
              <span className="text-xl">{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
              {alerta.mensagem}
            </div>
          </div>
        )}
    </div>
  );
};

