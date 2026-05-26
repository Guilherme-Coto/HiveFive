import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const BROWN = '#4f3119';

export const ProdutoCreate = ({ onCreated }: { onCreated: () => void }) => {
  const [nome, setNome] = useState('');
  const [publicacaoId, setPublicacaoId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { token } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicacaoId) return alert('Preencha o ID da publicação');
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
      alert('Produto criado com sucesso!');
      onCreated();
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      alert('Erro ao criar produto');
    } finally {
      setSubmitting(false);
    }
  };

  return (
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
  );
};