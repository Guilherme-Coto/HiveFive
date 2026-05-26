import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import type { Produto } from './ProdutoList';

const BROWN = '#4f3119';

export const ProdutoSearch = ({ onProdutoSeguido, seguidos }: { onProdutoSeguido: () => void; seguidos: number[] }) => {
  const [pesquisa, setPesquisa] = useState('');
  const [resultados, setResultados] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  const pesquisar = async () => {
    if (!pesquisa.trim()) return;
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:3000/produto/pesquisar?q=${encodeURIComponent(pesquisa)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResultados(response.data);
    } catch (error) {
      console.error('Erro na pesquisa:', error);
    } finally {
      setLoading(false);
    }
  };

  const seguirProduto = async (produtoId: number) => {
    try {
      await axios.post(`http://localhost:3000/produto/${produtoId}/seguir`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Produto adicionado aos seguidos!');
      onProdutoSeguido();
    } catch (error) {
      console.error('Erro ao seguir produto:', error);
    }
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Pesquisar produtos..."
          value={pesquisa}
          onChange={e => setPesquisa(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && pesquisar()}
          className="flex-1 p-3 rounded-full border-2 bg-[#FAEAA0] border-[#4f3119] outline-none"
        />
        <button
          onClick={pesquisar}
          className="px-6 py-2 rounded-full font-semibold bg-[#4f3119] text-white"
        >
          Pesquisar
        </button>
      </div>

      {resultados.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-2" style={{ color: BROWN }}>Resultados</h3>
          <div className="space-y-2">
            {resultados.map(p => (
              <div key={p.id} className="flex justify-between items-center p-3 rounded-xl border-2 bg-[#FAEAA0]/70 border-[#4f3119]">
                <div>
                  <p className="font-semibold">{p.metadata.nome}</p>
                  {p.metadata.preco_atual && <p className="text-sm">€{p.metadata.preco_atual}</p>}
                  {p.metadata.loja && <p className="text-xs opacity-60">{p.metadata.loja}</p>}
                </div>
                <button
                  onClick={() => seguirProduto(p.id)}
                  disabled={seguidos.includes(p.id)}
                  className="px-4 py-1 rounded-full text-sm font-semibold bg-green-600 text-white disabled:opacity-50"
                >
                  {seguidos.includes(p.id) ? 'Seguindo' : 'Seguir'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};