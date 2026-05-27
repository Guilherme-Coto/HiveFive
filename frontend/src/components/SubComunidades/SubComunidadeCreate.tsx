import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface Props {
  onCreated: () => void;
  nomeProposta?: string;
  descricaoProposta?: string;
  comunidadePaiId?: number;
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
}: Props) => {
    const [nome, setNome] = useState(nomeProposta);
    const [descricao, setDescricao] = useState(descricaoProposta);
    const [regras, setRegras] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [loadingDesc, setLoadingDesc] = useState(false);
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
            setTimeout(() => {
                setNome(""); setDescricao(""); setRegras("");
                onCreated();
            }, 1500);
        } catch (error: any) {
            console.error('Erro ao criar subcomunidade:', error);
            mostrarAlerta(error.response?.data?.error || 'Erro ao criar subcomunidade.', 'erro');
        } finally {
            setSubmitting(false);
        }
    };

    const handlerDescription = async () => {
        if (!nome) {
            mostrarAlerta("O nome da subcomunidade é obrigatório para gerar a descrição.", "erro");
            return;
        }

        setLoadingDesc(true);
        try {
            const res = await axios.post("http://localhost:3000/comunidade/descricao", 
                { nome });  
            setDescricao(res.data.descricao);
        } catch (error) {
            mostrarAlerta("Erro ao gerar descrição automática.", "erro");
        } finally {
            setLoadingDesc(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen py-10 px-4">
            <div className="bg-[#f7e9a1] w-full max-w-2xl py-8 px-8 shadow-lg rounded-2xl border-2 border-[#4f3119]">
                <h3 className="text-2xl font-bold titulo text-center mb-6" style={{ color: '#cf391f' }}>
                    Nova Subcomunidade
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="texto font-bold block mb-1">Nome da Subcomunidade:</label>
                        <input
                            value={nome}
                            disabled
                            className="w-full p-3 rounded-lg border-2 border-[#4f3119] bg-gray-200 cursor-not-allowed transition-colors"
                        />
                    </div>

                    <div>
                        <label className="texto font-bold block mb-1">Descrição:</label>
                        <textarea
                            value={descricao}
                            onChange={e => setDescricao(e.target.value)}
                            className="w-full p-3 rounded-lg border-2 border-[#4f3119] bg-white focus:outline-none focus:border-[#cf391f]"
                            rows={4}
                            required
                        />
                        <button
                            type="button"
                            onClick={handlerDescription}
                            disabled={loadingDesc}
                            className="text-sm text-blue-700 font-bold hover:underline disabled:opacity-50 mt-1"
                        >
                            {loadingDesc ? "A gerar..." : "Gerar descrição automática"}
                        </button>
                        <p className={`text-xs mt-1 ${descricao.length >= 20 ? 'text-green-600' : 'text-red-500'}`}>
                            {descricao.length}/20 caracteres mínimos
                        </p>
                    </div>
    
                    <div>
                        <label className="texto font-bold block mb-1">Regras (mínimo 20 caracteres):</label>
                        <textarea
                            value={regras}
                            onChange={e => setRegras(e.target.value)}
                            className="w-full p-3 rounded-lg border-2 border-[#4f3119] bg-white focus:outline-none focus:border-[#cf391f]"
                            rows={4}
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
                            className="px-10 py-3 bg-[#4f3119] text-[#fdf5d7] rounded-full hover:bg-[#4f3119]/80 disabled:opacity-50 font-bold text-lg transition-all"
                        >
                            {submitting ? 'A criar...' : 'Criar Subcomunidade'}
                        </button>
                    </div>
                </form>

                {alerta.tipo && (
                    <div className="fixed bottom-5 right-5 z-50">
                        <div className={`px-6 py-4 rounded-2xl border-4 font-black flex items-center gap-3 ${
                            alerta.tipo === 'sucesso' ? 'bg-[#f7e9a1] border-[#4f3119] text-[#4f3119]' : 'bg-[#f7e9a1] border-[#cf391f] text-[#cf391f]'
                        }`}>
                            <span>{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
                            {alerta.mensagem}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};