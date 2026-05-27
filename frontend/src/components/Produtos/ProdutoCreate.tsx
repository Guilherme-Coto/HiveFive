import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const BROWN = '#4f3119';

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

export const ProdutoCreate = ({ onCreated }: { onCreated: () => void }) => {
  const [nome, setNome] = useState('');
  const [publicacaoId, setPublicacaoId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { token } = useAuth();
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicacaoId) return mostrarAlerta("Preencha o ID da publicação", "erro");
    setSubmitting(true);
    try {
      await axios.post('http://localhost:3000/produto/',
        {
          publicacaoId: parseInt(publicacaoId),
          metadata: {
            nome: nome
          }
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      mostrarAlerta("Produto criado com sucesso!", "sucesso");
      onCreated();
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      mostrarAlerta("Erro ao criar produto", "erro");
    } finally {
      setSubmitting(false);
    }
  };

  return (
      <>
    <form onSubmit={handleSubmit} className="mb-6 p-4 rounded-2xl border-2 bg-[#FAEAA0]/70 border-[#4f3119]">
      <h3 className="font-bold mb-3" style={{ color: BROWN }}>Criar Produto (recomendação)</h3>
      <div className="mb-3">
        <input
          type="text"
          placeholder="Nome do produto"
          value={nome}
          onChange={e => setNome(e.target.value)}
          className="w-full p-2 rounded-lg border-2 border-[#4f3119] bg-white"
          required
        />
      </div>
      <div className="mb-3">
        <input
          type="number"
          placeholder="ID da publicação associada"
          value={publicacaoId}
          onChange={e => setPublicacaoId(e.target.value)}
          className="w-full p-2 rounded-lg border-2 border-[#4f3119] bg-white"
          required
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2 rounded-full font-semibold text-white bg-[#4f3119] disabled:opacity-50"
      >
        {submitting ? 'A criar...' : 'Criar Produto'}
      </button>
    </form>
    {/* Alerta */}
      {alerta.tipo && (
        <div className="fixed bottom-5 right-5 z-50 animate-slideUp">
          <div className={`px-6 py-4 rounded-2xl border-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] font-black flex items-center gap-3 transition-all ${
            alerta.tipo === 'sucesso' ? 'bg-[#f7e9a1] border-[#4f3119] text-[#4f3119]' : 'bg-[#f7e9a1] border-[#cf391f] text-[#cf391f]'
          }`}>
            <span className="text-xl">{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
            {alerta.mensagem}
          </div>
        </div>
      )}
  </>
  );
};