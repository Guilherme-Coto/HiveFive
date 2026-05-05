import { useState } from 'react';
import { Navbar } from './components/Navbar';
//import { CountryList } from './components/CountryList';

type View = 'home' | 'topicos' | 'books' | 'weather' | 'posts';

function App() {
  const [view, setView] = useState<View>('home');

  return (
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
      </main>
    </div>
  );
}

export default App;