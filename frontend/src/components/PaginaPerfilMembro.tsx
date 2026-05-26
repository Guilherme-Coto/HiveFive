import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { PublicacaoList } from "./Publicacoes/PublicacaoList";

interface Comunidade {
  comunidadeId: number;
  nome: string;
}

type Aba = 'posts' | 'comunidades';

interface PerfilMembroProps {
  userId: number;
  nomeMembro: string;
  avatarMembro?: string;
  onVoltar: () => void;
  onOpenComunidade: (id: number) => void;
}

export const PaginaPerfilMembro = ({ userId, nomeMembro, avatarMembro, onVoltar, onOpenComunidade }: PerfilMembroProps) => {
  const [activeAba, setActiveAba] = useState<Aba>('comunidades');
  const [comunidadesDoMembro, setComunidadesDoMembro] = useState<Comunidade[]>([]);
  const [loadingComunidades, setLoadingComunidades] = useState<boolean>(false);

  const token = localStorage.getItem("authToken");


  const fetchComunidadesDoMembro = useCallback(async () => {
    if (!userId) return;
    setLoadingComunidades(true);
    try {
      const response = await axios.get(`http://localhost:3000/utilizador/${userId}/comunidade`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComunidadesDoMembro(response.data);
    } catch (error) {
      console.error('Erro ao buscar as comunidades do membro:', error);
    } finally {
      setLoadingComunidades(false);
    }
  }, [userId, token]);

  useEffect(() => {
    if (activeAba === 'comunidades') {
      fetchComunidadesDoMembro();
    }
  }, [activeAba, fetchComunidadesDoMembro]);

 
  return (
    <div className="w-full min-h-screen imagem-bgrelva px-5 py-10 text-[#4f3119]">
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-6">

        <div className="w-full flex justify-start">
          <button
            onClick={onVoltar}
            className="flex items-center gap-2 text-sm font-bold rounded-full px-5 py-2 border-2 border-[#4f3119] bg-[#f7e9a1] shadow-sm transition-all duration-150 hover:-translate-x-1"
          >
            Voltar para a Comunidade
          </button>
        </div>

        <div className="relative flex flex-col items-center gap-2">
          <div className="relative w-28 h-28 rounded-full border-4 border-[#4f3119] flex items-center justify-center overflow-hidden bg-[#f7e9a1]/50 shadow-lg">
            {avatarMembro ? (
              <img
                src={avatarMembro.startsWith('http')
                     ? avatarMembro
                     : `http://localhost:3000${avatarMembro.startsWith('/') ? '' : '/'}${avatarMembro}`}
                alt="Avatar"
                className="w-full h-full object-cover"
              />) : (
              <svg className="w-16 h-16 text-[#4f3119]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            )}
          </div>

          <h3 className="font-climate text-xl tracking-tight mt-2 color-[#cf391f]">@{nomeMembro}</h3>
          <p className="texto">bio por definir 🐝</p>
        </div>

        <div className="w-full bg-[#f7e9a1] border-2 border-[#4f3119] rounded-xl overflow-hidden shadow-md mt-6">
          <div className="grid grid-cols-2 border-b-2 border-[#4f3119] font-medium text-center bg-[#4f3119]/5 texto">
            <button
              onClick={() => setActiveAba('posts')}
              className={`py-3 ${activeAba === 'posts' ? 'bg-[#4f3119] text-[#f7e9a1] font-bold' : ''}`}
            >
              Posts
            </button>
            <button
              onClick={() => setActiveAba('comunidades')}
              className={`py-3 border-l-2 border-[#4f3119] ${activeAba === 'comunidades' ? 'bg-[#4f3119] text-[#f7e9a1] font-bold' : ''}`}
            >
              Comunidade
            </button>
          </div>

          <div className="p-6 min-h-[250px] bg-[#f7e9a1]">
            {activeAba === 'posts' && userId && (
              <PublicacaoList utilizadorId={Number(userId)} nomeDonoPerfil={nomeMembro} />
            )}

            {activeAba === 'comunidades' && (
              <div className="flex flex-col gap-4 max-w-md mx-auto py-2 texto">
                {loadingComunidades && <p className="text-center italic animate-pulse">A carregar...</p>}

                {!loadingComunidades && comunidadesDoMembro.length === 0 && (
                  <p className="text-center italic opacity-60 py-4">Nenhuma comunidade visível.</p>
                )}

                {!loadingComunidades && comunidadesDoMembro.map((comunidade) => (
                  <button
                    key={comunidade.comunidadeId}
                    onClick={() => onOpenComunidade(comunidade.comunidadeId)}
                    className="w-full py-3.5 px-6 border-2 border-[#4f3119] rounded-full bg-[#f7e9a1] text-lg font-medium shadow-sm hover:bg-[#4f3119] hover:text-[#f7e9a1] transition-all"
                  >
                    {comunidade.nome}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};