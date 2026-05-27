import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const BROWN = '#4f3119';

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

interface Utilizador {
  id: number;
  nome: string;
  email: string;
}

interface Comunidade {
  comunidadeId: number;
  nome: string;
}

interface Publicacao {
  id: number;
  mensagem: string;
}

interface Comentario {
  id: number;
  comentario: string;
  publicacaoId: number;
}

export const DenunciaCreate = ({ onDenunciaCriada }: { onDenunciaCriada: () => void }) => {
  const [alvoTipo, setAlvoTipo] = useState<'publicacao' | 'utilizador' | 'comunidade' | 'comentario'>('publicacao');
  const [alvoId, setAlvoId] = useState('');
  const [motivo, setMotivo] = useState('');
  const [erroMotivo, setErroMotivo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [utilizadores, setUtilizadores] = useState<Utilizador[]>([]);
  const [comunidades, setComunidades] = useState<Comunidade[]>([]);
  const [publicacoes, setPublicacoes] = useState<Publicacao[]>([]);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const { token, userId } = useAuth();

  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoadingItems(true);
      setAlvoId('');
      
      try {
        if (alvoTipo === 'utilizador') {
          const response = await axios.get('http://localhost:3000/utilizador/', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const outrosUtilizadores = response.data.filter((u: Utilizador) => u.id !== userId);
          setUtilizadores(outrosUtilizadores);
        } 
        else if (alvoTipo === 'comunidade') {
          const response = await axios.get(`http://localhost:3000/utilizador/${userId}/comunidade`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setComunidades(response.data);
        }
        else if (alvoTipo === 'publicacao') {
          const comunidadesRes = await axios.get(`http://localhost:3000/utilizador/${userId}/comunidade`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const comunidadesIds = comunidadesRes.data.map((c: Comunidade) => c.comunidadeId);
          
          const todasPublicacoes: Publicacao[] = [];
          for (const comId of comunidadesIds) {
            try {
              const pubsRes = await axios.get(`http://localhost:3000/publicacao/comunidade/${comId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              todasPublicacoes.push(...pubsRes.data);
            } catch (e) {}
          }
          setPublicacoes(todasPublicacoes);
        }
        else if (alvoTipo === 'comentario') {
          // Buscar todas as publicações primeiro para ter os IDs
          const comunidadesRes = await axios.get(`http://localhost:3000/utilizador/${userId}/comunidade`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const comunidadesIds = comunidadesRes.data.map((c: Comunidade) => c.comunidadeId);
          
          const publicacoesIds: number[] = [];
          for (const comId of comunidadesIds) {
            try {
              const pubsRes = await axios.get(`http://localhost:3000/publicacao/comunidade/${comId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              publicacoesIds.push(...pubsRes.data.map((p: any) => p.id));
            } catch (e) {}
          }
          
          // Buscar TODOS os comentários e filtrar
          const allComentariosRes = await axios.get('http://localhost:3000/comentario/', {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          const comentariosFiltrados = allComentariosRes.data.filter((c: any) => 
            publicacoesIds.includes(c.publicacaoId)
          );
          
          setComentarios(comentariosFiltrados);
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoadingItems(false);
      }
    };

    fetchData();
  }, [alvoTipo, token, userId]);

  const handleMotivoChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const texto = e.target.value;
    setMotivo(texto);
    if (texto.length < 10) {
      setErroMotivo(`Mínimo de 10 caracteres (faltam ${10 - texto.length})`);
    } else {
      setErroMotivo('');
    }
  };

  const getSelectPlaceholder = () => {
    switch (alvoTipo) {
      case 'utilizador': return 'Selecione um utilizador';
      case 'comunidade': return 'Selecione uma comunidade';
      case 'publicacao': return 'Selecione uma publicação';
      case 'comentario': return 'Selecione um comentário';
      default: return 'Selecione um item';
    }
  };

  const getSelectOptions = () => {
    switch (alvoTipo) {
      case 'utilizador':
        return utilizadores.map(u => ({ id: u.id, label: `${u.nome} (${u.email})` }));
      case 'comunidade':
        return comunidades.map(c => ({ id: c.comunidadeId, label: c.nome }));
      case 'publicacao':
        return publicacoes.map(p => ({ 
          id: p.id, 
          label: p.mensagem ? p.mensagem.substring(0, 60) + '...' : `Publicação ${p.id}`
        }));
      case 'comentario':
        return comentarios.map(c => ({ 
          id: c.id, 
          label: c.comentario ? c.comentario.substring(0, 60) + '...' : `Comentário ${c.id}`
        }));
      default:
        return [];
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

    try {
      await axios.post('http://localhost:3000/denuncia/', denunciaData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      mostrarAlerta("Denúncia enviada com sucesso!", "sucesso");
      onDenunciaCriada();
    } catch (error: any) {
      console.error('Erro ao criar denúncia:', error);
      if (error.response?.data?.errors) {
        mostrarAlerta('Erro: ' + error.response.data.errors.join(', '), "erro");
      } else {
        mostrarAlerta("Erro ao criar denúncia.", "erro");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const options = getSelectOptions();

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
          
          {loadingItems ? (
            <div className="p-2 text-center text-sm bg-white rounded-lg border-2 border-[#4f3119]">
              A carregar...
            </div>
          ) : (
            <select
              value={alvoId}
              onChange={e => setAlvoId(e.target.value)}
              className="p-2 rounded-lg border-2 border-[#4f3119] bg-white"
              required
            >
              <option value="">{getSelectPlaceholder()}</option>
              {options.map(opt => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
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
          disabled={submitting || motivo.length < 10 || !alvoId}
          className="w-full py-2 rounded-full font-semibold text-white bg-[#4f3119] disabled:opacity-50"
        >
          {submitting ? 'A enviar...' : 'Enviar Denúncia'}
        </button>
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
    </>
  );
};