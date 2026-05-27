import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface Props {
  onCreated: () => void;
  nomeProposta?: string;
  descricaoProposta?: string;
  comunidadePaiId?: number;
  comunidadePaiNome?: string;
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

export const SubcomunidadeCreate = ({ 
  onCreated, 
  nomeProposta = '', 
  descricaoProposta = '', 
  comunidadePaiId, 
  comunidadePaiNome = '' 
}: Props) => {
  const [nome, setNome] = useState(nomeProposta);
  const [descricao, setDescricao] = useState(descricaoProposta);
  const [regras, setRegras] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });
  const { token } = useAuth();

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => setAlerta({ mensagem: '', tipo: null }), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (descricao.length < 20) {
      mostrarAlerta('A descrição deve ter no mínimo 20 caracteres.', 'erro');
      setSubmitting(false);
      return;
    }
    if (regras.length < 20) {
      mostrarAlerta('As regras devem ter no mínimo 20 caracteres.', 'erro');
      setSubmitting(false);
      return;
    }

    try {
      await axios.post('http://localhost:3000/subcomunidade/', {
        nome,
        descricao,
        regras,
        comunidadePaiId: comunidadePaiId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      mostrarAlerta('Subcomunidade criada com sucesso!', 'sucesso');
      
      // Reseta os campos e notifica o pai após sucesso
      setTimeout(() => {
        setNome("");
        setDescricao("");
        setRegras("");
        onCreated();
      }, 1500);
    } catch (error: any) {
      console.error('Erro ao criar subcomunidade:', error);
      mostrarAlerta(error.response?.data?.error || 'Erro ao criar subcomunidade.', 'erro');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen py-10 px-4">
      <div className="bg-[#f7e9a1] w-full max-w-2xl py-8 px-8 shadow-lg rounded-2xl border-2 border-[#4f3119]">
        <h3 className="text-2xl font-bold titulo text-center mb-6" style={{ color: '#cf391f' }}>
          {comunidadePaiNome ? `Nova Subcomunidade em ${comunidadePaiNome}` : 'Nova Subcomunidade'}
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="texto font-bold block mb-1">Nome da Subcomunidade:</label>
            <input
              value={nome}
              onChange={e => setNome(e.target.value)}
              className="w-full p-3 rounded-lg border-2 border-[#4f3119] bg-white focus:outline-none focus:border-[#cf391f] transition-colors"
              placeholder="Ex: Programadores, Designers, Gamers..."
              required
            />
          </div>

          <div>
            <label className="texto font-bold block mb-1">Descrição (mínimo 20 caracteres):</label>
            <textarea
              value={descricao}
              onChange={e => setDescricao(e.target.value)}
              className="w-full p-3 rounded-lg border-2 border-[#4f3119] bg-white focus:outline-none focus:border-[#cf391f] transition-colors"
              rows={4}
              placeholder="Descreve o propósito e objetivos da subcomunidade..."
              required
            />
            <p className={`text-xs mt-1 ${descricao.length >= 20 ? 'text-green-600' : 'text-red-500'}`}>
              {descricao.length}/20 caracteres mínimos
            </p>
          </div>

          <div>
            <label className="texto font-bold block mb-1">Regras (mínimo 20 caracteres):</label>
            <textarea
              value={regras}
              onChange={e => setRegras(e.target.value)}
              className="w-full p-3 rounded-lg border-2 border-[#4f3119] bg-white focus:outline-none focus:border-[#cf391f] transition-colors"
              rows={4}
              placeholder="Define as regras de conduta da subcomunidade..."
              required
            />
            <p className={`text-xs mt-1 ${regras.length >= 20 ? 'text-green-600' : 'text-red-500'}`}>
              {regras.length}/20 caracteres mínimos
            </p>
          </div>

          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="px-10 py-3 bg-[#4f3119] text-[#fdf5d7] rounded-full hover:bg-[#4f3119]/80 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:scale-100 font-bold text-lg"
            >
              {submitting ? 'A criar...' : 'Criar Subcomunidade'}
            </button>
          </div>
        </form>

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
      </div>
    </div>
  );
};