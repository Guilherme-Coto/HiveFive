import { useState, useEffect, useCallback } from 'react';

interface Topico { 
  id: number; 
  nome: string; 
  descricao: string; 
}

export const BookList = () => {
  const [topicos, setTopicos] = useState<Topico[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBooks = useCallback(() => {
    setLoading(true);
    fetch('http://localhost:3000/api/books')
      .then(res => { if (!res.ok) throw new Error(`Erro ${res.status}`); return res.json(); })
      .then((data: Topico[]) => { setTopicos(data); setLoading(false); })
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  if (loading) return <div className="text-center animate-pulse py-20">A carregar livros…</div>;

  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {topicos.map(b => (
        <div key={b.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200
          hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
          <h3 className="text-base font-bold text-slate-800"></h3>
          <p className="text-xs text-gray-400 mt-1 font-mono">ISBN: </p>
        </div>
      ))}
    </div>
  );
};