import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Login } from './components/Login';
import { Registo } from './components/Registo';
import { PaginaPerfil } from './components/PaginaPerfil';
import { PaginaPerfilMembro } from './components/PaginaPerfilMembro';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ComunidadeList } from './components/Comunidades/ComunidadeList';
import { ComunidadeCreate } from './components/Comunidades/ComunidadeCreate';
import { ComunidadePage } from './components/Comunidades/ComunidadePage';
import { ComunidadeUserList} from './components/Comunidades/ComunidadeUserList';
import { SubComunidadeList } from './components/SubComunidades/SubComunidadeList';
import { SubComunidadePage } from './components/SubComunidades/SubComunidadePage';
import { EventoPage } from './components/Eventos/EventoPage';
import { EventoCreate } from './components/Eventos/EventoCreate';
import { motion } from "framer-motion";

import { NotificacaoList } from './components/Notificacoes/NotificacaoList';
import { DenunciaList } from './components/Denuncias/DenunciaList';
import { ProdutoList } from './components/Produtos/ProdutoList';
import { VotacaoList } from './components/Votacoes/VotacaoList';

// Manter as tuas votações antigas se quiseres
import { VotacaoList as VotacaoComunidadeList } from './components/Votacoes/VotacaoComunidadeList';
import { VotacaoList as VotacaoUtilizadorList } from './components/Votacoes/VotacaoUtilizador';

type View = 'home' | 'login'| 'registo' | 'comunidade_list' | 'comunidade_create' | 
  'comunidade_open' | 'comunidade_user' | 'subcomunidade_open' | 'subcomunidade_list' | 
  'perfil' | 'perfil_membro' | 'evento' | 'notificacoes' | 'denuncias' | 'denuncias_recebidas' | 'votacoes' |
  'votacoes_comunidade' | 'votacoes_utilizador' | 'produtos' | 'evento_create';

function AppContent() {
  const { token, userId, logout: authLogout, user } = useAuth();
  const [view, setView] = useState<View>('home');
  const [comunidadeId, setComunidadeId] = useState<number | null>(null);
  const [subComunidadeId, setSubComunidadeId] = useState<number | null>(null);
  const [eventoId, setEventoId] = useState<number | null>(null);
  const [membroClicado, setMembroClicado] = useState<{ id: number; nome: string; avatar?: string } | null>(null);
  const isLoggedIn = !!token;
  const [username, setUsername] = useState<string | null>(localStorage.getItem('nome'));
  
  useEffect(() => {
    if (token && view === 'home') {
      setView('comunidade_list');
    }
  }, [token, view]);

  const handleLoginSuccess = (avatarUrlDoBackend?: string, usernameDoBackend?: string) => {
      if (usernameDoBackend) {
        localStorage.setItem('nome', usernameDoBackend);
        setUsername(usernameDoBackend);
      }

      setView('comunidade_list');
    };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('http://localhost:3000/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (error) {
        console.error('Erro no logout via API:', error);
      }
    }

    localStorage.removeItem('nome');
    setUsername(null);

    authLogout();
    setView('home');
  };

  return (
      <div className="min-h-screen bg-[#f7e9a1]" style={{overflow: "hidden"}}>
        <Navbar
          setView={(v) => setView(v as View)}
          currentView={view}
          isLoggedIn={isLoggedIn}
          userAvatar={user?.avatar}
          onLogout={handleLogout}
        />
        <main>

          {view === 'home' && (
            <div className="flex flex-col items-center justify-center text-center py-[22vh] gap-6 ">
              <img src="batom.png" className="absolute top-20 left-10 w-[200px] opacity-70 rotate-12 animate-float"/>
              <img src="claquete.png" className="absolute bottom-20 right-[10vh] w-48 opacity-70 -rotate-12 animate-float-reverse"/>
              <img src="f1.png" className="absolute top-25 right-[200px] w-48 opacity-70 -rotate-12 animate-float"/>
              <img src="futebol.png" className="absolute top-[50vh] right-[50vh] w-48 opacity-70 -rotate-12 animate-float-reverse"/>
              <img src="notamusical.png" className="absolute top-[40vh] left-[40vh] w-[200px] opacity-70 rotate-12 animate-float"/>
              <img src="oculos.png" className="absolute top-[80vh] left-[20vh] w-[200px] opacity-70 rotate-12 animate-float-reverse"/>
              <img src="atomo.png" className="absolute top-[10vh] left-[60vh] w-[200px] opacity-70 rotate-12 animate-float"/>
              <img src="monitor.png" className="absolute top-[10vh] right-[20vh] w-[200px] opacity-70 rotate-12 animate-float-reverse"/>
              <img src="pernadefrango.png" className="absolute top-[50vh] left-[10vh] w-[200px] opacity-70 rotate-12 animate-float"/>
              <img src="pincel.png" className="absolute bottom-[10vh] left-[80vh] w-[200px] opacity-70 rotate-12 animate-float-reverse"/>
              <img src="porco.png" className="absolute top-[9vh] left-[100vh] w-[200px] opacity-70 rotate-12 animate-float"/>
              <motion.h2 className="titulo z-10 "
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1 }}
                >
                Bem-vindo ao<br />
                <span className="titulo z-10">Painel do <span className="font-climate z-10">HIVE FIVE</span></span>
              </motion.h2>
              <motion.p className="texto z-10 max-w-md"
                  initial={{ y: -30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1 }}
              >
                Vamos lá abelhas, espalhem-se e multipliquem-se.
                Tenham cuidado com galos,são o nosso inimigo Nº1.
              </motion.p>
            </div>
          )}

          {view === 'login' && (
              <div className="w-full imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
              <Login onLogin={(avatarDoUser, nomeDoUser) => handleLoginSuccess(avatarDoUser, nomeDoUser)} /></section>
          </div>
          )}
          {view == 'registo' &&
          (<div className="w-full min-h-screen imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
            <Registo onRegistar={() => setView('login')}/>
            </section> </div>)}

          {view === 'comunidade_list' && (
            <ComunidadeList onOpenComunidade={(id) => {
              setComunidadeId(id);
              setView('comunidade_open');
            }} />
          )}

          {view === 'comunidade_open' && comunidadeId !== null && (
              <ComunidadePage
                comunidadeId={comunidadeId}
                onVoltar={() => setView('comunidade_list')}
                onOpenSubComunidade={() => setView('subcomunidade_list')}
                setView={(v) => setView(v as View)}
                // Passa o objeto completo do membro clicado
                setPerfilUtilizadorId={(membro) => setMembroClicado(membro)}
              />
            )}


          {view == 'subcomunidade_list' && comunidadeId !== null && (
            <SubComunidadeList
              comunidadeId={comunidadeId}
              onOpenSubComunidade={(id) => {
                setSubComunidadeId(id);
                setView('subcomunidade_open')
              }}
              onVoltar={() => setView('comunidade_list')}
            />
          )}

          {view == 'comunidade_create' && (
            <div className="w-full min-h-screen imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
              <ComunidadeCreate onCreated={() => setView('comunidade_list')} />
            </section></div>
          )}
          {view == 'comunidade_user' && (
            <ComunidadeUserList
              onOpenComunidade={(id) => {
                setComunidadeId(id);
                setView('comunidade_open');
              }}
              onOpenSubComunidade={(id) => {
                setSubComunidadeId(id);
                setView('subcomunidade_open');
              }}
            />
          )}
          {view == 'subcomunidade_open' && subComunidadeId !== null && (
            <section>
              <SubComunidadePage
                subComunidadeId={subComunidadeId}
                onVoltar={() => setView('subcomunidade_list')}
                onOpenEvento={(id)=> {
                  setEventoId(id);
                  setView('evento');
                }}
                setView={(v) => setView(v as View)}
                setPerfilUtilizadorId={(membro) => setMembroClicado(membro)}
              />
            </section>
          )}
          {view === 'perfil_membro' && membroClicado !== null && (
              <PaginaPerfilMembro
                userId={membroClicado.id}
                nomeMembro={membroClicado.nome}
                avatarMembro={membroClicado.avatar}
                onVoltar={() => setView('comunidade_open')}
                onOpenComunidade={(id) => {
                  setComunidadeId(id);
                  setView('comunidade_open');
                }}
              />
            )}
          {view == 'evento' && eventoId != null && (
            <EventoPage
              eventoID={eventoId}
              onVoltar={() => setView('subcomunidade_open')}
            />
          )}
          
          {view === 'perfil' && (
            <PaginaPerfil
              userId={userId}
              userAvatar={user?.avatar ? `http://localhost:3000${user.avatar}` : undefined}
              username={username || "utilizador"}
              setView={(v) => setView(v as View)}
              onOpenComunidade={(id) => {
                setComunidadeId(id);
                setView('comunidade_open');
              }}
            />
          )}

          {/* Notificacoes */}
          {view === 'notificacoes' && <NotificacaoList />}
          
          {/* Denuncias */}
          {view === 'denuncias' && <DenunciaList />}
          {view === 'denuncias_recebidas' && <DenunciasRecebidas />}
          
          {/* Produtos */}
          {view === 'produtos' && <ProdutoList />}
          
          {/* Votacoes */}
          {view === 'votacoes' && 
          (<VotacaoList 
            onCriarComunidade ={() => {
              setView("comunidade_create")
            }}
            onCriarEvento={(id) => {
              setSubComunidadeId(id);
              setView("evento_create");
            }}
          />)}
          {view === 'votacoes_comunidade' && <VotacaoComunidadeList />}
          {view === 'votacoes_utilizador' && <VotacaoUtilizadorList />}
            
          {view === 'evento_create' && subComunidadeId !== null && (
            <div className="w-full min-h-screen imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
              <EventoCreate 
                  subComunidadeId={subComunidadeId} 
                  onCreated={() => {
                    setView('subcomunidade_open');
                    setEventoId(null); 
                  }} 
                />
            </section>
            </div>
          )}
          
        </main>
      </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}