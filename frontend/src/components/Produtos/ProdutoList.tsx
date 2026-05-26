import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { ProdutoSearch } from './ProdutoSearch';
import { ProdutoCreate } from './ProdutoCreate';

export interface Produto {
  id: number;
  publicacaoId: number | null;
  metadata: {
    nome: string;
    preco_atual?: number;
    loja?: string;
    url?: string;
  };
  timestamp: string;
}

const BROWN = '#4f3119';

export const ProdutoList = () => {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [seguidos, setSeguidos] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarCreate, setMostrarCreate] = useState(false);
  const { token } = useAuth();

  const fetchProdutosSeguidos = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/produto/seguidos', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProdutos(response.data);
      setSeguidos(response.data.map((p: Produto) => p.id));
    } catch (error) {
      console.error('Erro ao carregar produtos seguidos:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const deixarSeguir = async (produtoId: number) => {
    try {
      await axios.delete(`http://localhost:3000/produto/${produtoId}/seguir`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSeguidos(prev => prev.filter(id => id !== produtoId));
      setProdutos(prev => prev.filter(p => p.id !== produtoId));
      alert('Produto removido dos seguidos');
    } catch (error) {
      console.error('Erro ao deixar de seguir:', error);
    }
  };

  useEffect(() => { fetchProdutosSeguidos(); }, [fetchProdutosSeguidos]);

  if (loading) return (
    <div className="text-center animate-pulse py-20" style={{ color: BROWN }}>
      A carregar produtos...
    </div>
  );

  return (
    <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold" style={{ color: BROWN }}>Produtos</h1>
          <button
            onClick={() => setMostrarCreate(!mostrarCreate)}
            className="px-4 py-2 rounded-full text-sm font-semibold border-2"
            style={{ borderColor: BROWN, color: BROWN }}
          >
            {mostrarCreate ? 'Cancelar' : '+ Criar Produto'}
          </button>
        </div>

        {mostrarCreate && <ProdutoCreate onCreated={() => {
          setMostrarCreate(false);
          fetchProdutosSeguidos();
        }} />}

        <ProdutoSearch onProdutoSeguido={() => fetchProdutosSeguidos()} seguidos={seguidos} />

        <h2 className="text-xl font-semibold mb-3 mt-8" style={{ color: BROWN }}>Produtos que segue</h2>
        {produtos.length === 0 ? (
          <div className="text-center py-16">
            <p className="mt-3">Ainda não segues nenhum produto</p>
            <p className="text-sm opacity-60">Pesquisa acima para encontrar produtos</p>
          </div>
        ) : (
          <div className="space-y-2">
            {produtos.map(p => (
              <div key={p.id} className="flex justify-between items-center p-3 rounded-xl border-2 bg-[#FAEAA0] border-[#4f3119]">
                <div>
                  <p className="font-semibold">{p.metadata.nome}</p>
                  {p.metadata.preco_atual && <p className="text-sm">€{p.metadata.preco_atual}</p>}
                </div>
                <button
                  onClick={() => deixarSeguir(p.id)}
                  className="px-4 py-1 rounded-full text-sm font-semibold bg-red-600 text-white"
                >
                  Deixar de seguir
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};