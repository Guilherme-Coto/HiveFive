import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { PublicacaoList } from "./Publicacoes/PublicacaoList";
import { NotificacaoList } from "./Notificacoes/NotificacaoList";
import { DenunciaList } from "./Denuncias/DenunciaList";
import { DenunciasRecebidas } from "./Denuncias/DenunciasRecebidas";

interface Comunidade {
  comunidadeId: number;
  nome: string;
}

type Aba = 'posts' | 'comunidades' | 'guardado' | 'notificacoes' | 'denuncias' | 'denuncias_recebidas';

export const PaginaPerfil = ({ userAvatar, onOpenComunidade, setView }: any) => {
  const [activeAba, setActiveAba] = useState<Aba>('comunidades');
  const [minhasComunidades, setMinhasComunidades] = useState<Comunidade[]>([]);
  const [loadingComunidades, setLoadingComunidades] = useState<boolean>(false);

  const [nomeUtilizador, setNomeUtilizador] = useState<string>('A carregar...');

  const { userId } = useAuth();
  const token = localStorage.getItem("authToken");

  const fetchDadosUtilizador = useCallback(async () => {
    if (!userId) return;
    try {
      const response = await axios.get(`http://localhost:3000/utilizador/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNomeUtilizador(response.data.nome);
    } catch (error) {
      console.error('Erro ao buscar dados do utilizador:', error);
      setNomeUtilizador('Utilizador');
    }
  }, [userId, token]);

  const fetchMinhasComunidades = useCallback(async () => {
    if (!userId) return;
    setLoadingComunidades(true);
    try {
      const response = await axios.get(`http://localhost:3000/utilizador/${userId}/comunidade`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMinhasComunidades(response.data);
    } catch (error) {
      console.error('Erro ao buscar as comunidades:', error);
    } finally {
      setLoadingComunidades(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchDadosUtilizador();
  }, [fetchDadosUtilizador]);

  useEffect(() => {
    if (activeAba === 'comunidades') {
      fetchMinhasComunidades();
    }
  }, [activeAba, fetchMinhasComunidades]);

  return (
    <div className="w-full min-h-screen imagem-bgrelva px-5 py-10 text-[#4f3119]">
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-6">

        <div className="relative flex flex-col items-center gap-2">
          <div className="relative w-28 h-28 rounded-full border-4 border-[#4f3119] flex items-center justify-center overflow-hidden bg-[#f7e9a1]/50 shadow-lg">
            {userAvatar ? (
                <img
                  src={userAvatar}
                  alt="Perfil"
                  className="w-32 h-32 rounded-full border-4 border-[#4f3119] object-cover mx-auto mb-4"
                />
                ) : (
              <svg className="w-16 h-16 text-[#4f3119]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            )}
          </div>

          <h3 className="font-climate text-xl tracking-tight mt-2 color-[#cf391f]">@{nomeUtilizador}</h3>
          <p className="texto">bio por definir🐝</p>
        </div>

        <div className="w-full bg-[#f7e9a1] border-2 border-[#4f3119] rounded-xl overflow-hidden shadow-md mt-6">
          <div className="grid grid-cols-6 border-b-2 border-[#4f3119] font-medium text-center bg-[#4f3119]/5 texto">
            <button onClick={() => setActiveAba('posts')} className={`py-3 ${activeAba === 'posts' ? 'bg-[#4f3119] text-[#f7e9a1] font-bold' : ''}`}>Posts</button>
            <button onClick={() => setActiveAba('comunidades')} className={`py-3 border-x-2 border-[#4f3119] ${activeAba === 'comunidades' ? 'bg-[#4f3119] text-[#f7e9a1] font-bold' : ''}`}>Comunidade</button>
            <button onClick={() => setActiveAba('guardado')} className={`py-3 ${activeAba === 'guardado' ? 'bg-[#4f3119] text-[#f7e9a1] font-bold' : ''}`}>Guardado</button>
            <button onClick={() => setActiveAba('notificacoes')} className={`py-3 border-x-2 border-[#4f3119] ${activeAba === 'notificacoes' ? 'bg-[#4f3119] text-[#f7e9a1] font-bold' : ''}`}>Notificações</button>
            <button onClick={() => setActiveAba('denuncias')} className={`py-3 border-x-2 border-[#4f3119] ${activeAba === 'denuncias' ? 'bg-[#4f3119] text-[#f7e9a1] font-bold' : ''}`}>Denúncias</button>
            <button onClick={() => setActiveAba('denuncias_recebidas')} className={`py-3 ${activeAba === 'denuncias_recebidas' ? 'bg-[#4f3119] text-[#f7e9a1] font-bold' : ''}`}>Denúncias Contra Mim</button>
          </div>

          <div className="p-6 min-h-[250px] bg-[#f7e9a1]">
            {activeAba === 'posts' && userId && (
              <PublicacaoList utilizadorId={Number(userId)} nomeDonoPerfil={nomeUtilizador} />
            )}
            {activeAba === 'comunidades' && (
              <div className="flex flex-col gap-4 max-w-md mx-auto py-2 texto" >
                {loadingComunidades && <p className="text-center italic animate-pulse">A carregar...</p>}
                {!loadingComunidades && minhasComunidades.map((comunidade) => (
                  <button
                    key={comunidade.comunidadeId}
                    onClick={() => onOpenComunidade(comunidade.comunidadeId)}
                    className="w-full py-3.5 px-6 border-2 border-[#4f3119] rounded-full bg-[#f7e9a1] text-lg font-medium shadow-sm hover:bg-[#4f3119] hover:text-[#f7e9a1] transition-all"
                  >
                    {comunidade.nome}
                  </button>
                ))}
                <button onClick={() => setView('comunidade_list')} className="w-full py-3.5 px-6 border-2 border-dashed border-[#4f3119]/60 rounded-full bg-black/5 text-center mt-2 italic hover:bg-[#4f3119]/80 hover:text-[#f7e9a1] transition-all hover:border-dashed hover:border-[#f7e9a1]/60">
                  Explorar mais...
                </button>
              </div>
            )}
            {activeAba === 'guardado' && userId && (
              <PublicacaoList
                salvos={true}
                utilizadorId={Number(userId)}
                nomeDonoPerfil={nomeUtilizador}
              />
            )}
            {activeAba === 'notificacoes' && (
              <NotificacaoList />
            )}
            {activeAba === 'denuncias' && (
              <DenunciaList />
            )}
            {activeAba === 'denuncias_recebidas' && (
              <DenunciasRecebidas />
            )}
          </div>
        </div>

      </div>
    </div>
  );
};