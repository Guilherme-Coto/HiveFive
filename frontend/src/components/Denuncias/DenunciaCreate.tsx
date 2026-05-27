import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const BROWN = '#4f3119';

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

export const DenunciaCreate = ({ onDenunciaCriada }: { onDenunciaCriada: () => void }) => {
  const [alvoTipo, setAlvoTipo] = useState<'publicacao' | 'utilizador' | 'comunidade' | 'comentario'>('publicacao');
  const [alvoId, setAlvoId] = useState('');
  const [motivo, setMotivo] = useState('');
  const [erroMotivo, setErroMotivo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { token, userId } = useAuth();

  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };

  const handleMotivoChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const texto = e.target.value;
    setMotivo(texto);
    if (texto.length < 10) {
      setErroMotivo(`Mínimo de 10 caracteres (faltam ${10 - texto.length})`);
    } else {
      setErroMotivo('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (motivo.length < 10) {
      setErroMotivo(`O motivo deve ter pelo menos 10 caracteres. Faltam ${10 - motivo.length} caracteres.`);
      return;
    }
    
    setSubmitting(true);
    
    const denunciaData = {
      denunciante_id: userId,
      alvo_tipo: alvoTipo,
      alvo_id: alvoId,
      motivo: motivo
    };

    console.log('Enviando denúncia:', denunciaData);

    try {
      const response = await axios.post('http://localhost:3000/denuncia/', denunciaData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('Resposta:', response.data);
      mostrarAlerta("Denúncia enviada com sucesso!", "sucesso");
      onDenunciaCriada();
    } catch (error: any) {
      console.error('Erro ao criar denúncia:', error);
      if (error.response) {
        console.error('Dados do erro:', error.response.data);
        if (error.response.data && error.response.data.errors) {
          mostrarAlerta('Erro: ' + error.response.data.errors.join(', '), "erro");
        } else if (error.response.data && error.response.data.message) {
          mostrarAlerta('Erro: ' + error.response.data.message, "erro");
        } else {
          mostrarAlerta('Erro: ' + JSON.stringify(error.response.data), "erro");
        }
      } else {
        mostrarAlerta("Erro ao criar denúncia.", "erro");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
      <>
    <form onSubmit={handleSubmit} className="mb-6 p-4 rounded-2xl border-2 bg-[#FAEAA0]/70 border-[#4f3119]">
      <h3 className="font-bold mb-3" style={{ color: BROWN }}>Nova Denúncia</h3>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <select
          value={alvoTipo}
          onChange={e => setAlvoTipo(e.target.value as any)}
          className="p-2 rounded-lg border-2 border-[#4f3119] bg-white"
        >
          <option value="publicacao">Publicação</option>
          <option value="comentario">Comentário</option>
          <option value="comunidade">Comunidade</option>
          <option value="utilizador">Utilizador</option>
        </select>
        <input
          type="text"
          placeholder="ID do alvo"
          value={alvoId}
          onChange={e => setAlvoId(e.target.value)}
          className="p-2 rounded-lg border-2 border-[#4f3119] bg-white"
          required
        />
      </div>
      <div>
        <textarea
          placeholder="Motivo da denúncia (mínimo 10 caracteres)"
          value={motivo}
          onChange={handleMotivoChange}
          className={`w-full p-2 rounded-lg border-2 bg-white mb-1 ${erroMotivo ? 'border-red-500' : 'border-[#4f3119]'}`}
          rows={3}
          required
        />
        {erroMotivo && (
          <p className="text-xs text-red-600 mb-2">{erroMotivo}</p>
        )}
        <p className="text-xs opacity-60 mb-2">
          {motivo.length}/10 caracteres mínimos
        </p>
      </div>
      <button
        type="submit"
        disabled={submitting || motivo.length < 10}
        className="w-full py-2 rounded-full font-semibold text-white bg-[#4f3119] disabled:opacity-50"
      >
        {submitting ? 'A enviar...' : 'Enviar Denúncia'}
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