import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Login } from './components/Login';
import { Registo } from './components/Registo';

//import { TopicoList } from './components/Topico'
import { AuthProvider } from './context/AuthContext';
import { ComunidadeList } from './components/Comunidades/ComunidadeList';
import { ComunidadeCreate } from './components/Comunidades/ComunidadeCreate';
import { ComunidadePage } from './components/Comunidades/ComunidadePage';
import { ComunidadeUserList} from './components/Comunidades/ComunidadeUserList';
import { SubComunidadePage } from './components/SubComunidades/SubComunidadePage';
import { motion } from "framer-motion";


type View = 'home' | 'login'| 'registo' | 'comunidade_list' | 'comunidade_create' | 'comunidade_open' | 'comunidade_user' | 'subcomunidade_open';

function App() {
  const [view, setView] = useState<View>('home');
  const [comunidadeId, setComunidadeId] = useState<number | null>(null);
  const [subComunidadeId, setSubComunidadeId] = useState<number | null>(null);

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#f7e9a1]" style={{overflow: "hidden"}}>
        <Navbar setView={(v) => setView(v as View)} currentView={view} />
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
              <Login onLogin={() => setView('comunidade_list')} />
            </section>
          </div>
          )}
          {view == 'registo' && 
          (<div className="w-full min-h-screen imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
            <Registo onRegistar={() => setView('login')}/>
            </section> </div>)}

          {view === 'comunidade_list' && (
            <div className="w-full min-h-screen imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
              <ComunidadeList onOpenComunidade={(id) => {
                setComunidadeId(id);
                setView('comunidade_open');
              }} />
            </section></div>
          )}

          {view === 'comunidade_open' && comunidadeId !== null && (
            <div className="w-full min-h-screen imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
              <ComunidadePage 
                comunidadeId={comunidadeId} 
                onVoltar={() => setView('comunidade_user')}
                onOpenSubComunidade={(id) => {
                  setSubComunidadeId(id);
                  setView('subcomunidade_open');
                }}
              />
            </section></div>
          )}
          {view == 'comunidade_create' && (
            <div className="w-full min-h-screen imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
              <ComunidadeCreate onCreated={() => setView('comunidade_list')} />
            </section></div>
          )}
          {view == 'comunidade_user' && (
            <div className="w-full min-h-screen imagem-bg px-5 py-10">
            <section className="max-w-4xl mx-auto">
              <ComunidadeUserList onOpenComunidade={(id) => {
                setComunidadeId(id);
                setView('comunidade_open');
              }} />
            </section></div>
          )}
          {view == 'subcomunidade_open' && subComunidadeId !== null && (
            <section>
              <SubComunidadePage 
                subComunidadeId={subComunidadeId} 
                onVoltar={() => setView('comunidade_user')}
              />
            </section>
          )}
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;