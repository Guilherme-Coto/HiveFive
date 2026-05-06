import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Login } from './components/Login';
import { TopicoList } from './components/TopicoList'
import { AuthProvider } from './context/AuthContext';

//import { CountryList } from './components/CountryList';

type View = 'home' | 'login' | 'topico';

function App() {
  const [view, setView] = useState<View>('home');

  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar setView={(v) => setView(v as View)} currentView={view} />
        <main className="container mx-auto px-6 py-8">

          {view === 'home' && (
            <div className="flex flex-col items-center justify-center text-center py-24 gap-6">
              <h2 className="text-5xl font-extrabold text-slate-800 leading-tight">
                Bem-vindo ao<br />
                <span className="text-blue-500">Painel Fullstack</span>
              </h2>
              <p className="text-gray-500 max-w-md text-lg">
                Explore dados públicos de países, consulte a sua API de livros da TP8,
                e veja o clima em qualquer cidade do mundo.
              </p>
            </div>
          )}
          
          {view === 'login' && (
            <section>
              <Login />
            </section>
          )}

          {view == 'topico' && <section> <TopicoList/></section>}

        </main>
      </div>
    </AuthProvider>
  );
}

export default App;