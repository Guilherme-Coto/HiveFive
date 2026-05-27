import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

interface Evento {
  id: number;
  nome: string;
  status: string;
  data_inicio: string;
  duracao: number;
  comunidadeId: number;
}

interface Mensagem {
  id?: number; //a mensagem na db não tem realmente um id
  nome: string;
  mensagem: string;
}

interface Props {
  eventoID: number;
  onVoltar: () => void;
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

const YELLOW   = '#FAEAA0';
const BROWN    = '#4f3119';
const YELLOW_2 = '#f8bc45';

export const EventoPage = ({ eventoID, onVoltar }: Props) => {
    const [evento, setEvento] = useState<Evento | null>(null);
    const [mensagem, setMensagem] = useState<Mensagem[]>([]);
    const [inputMensagem, setInputMensagem] = useState('');
    const [loading, setLoading] = useState(true);
    const [username, setUsername] = useState('');
    const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

    const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
      setAlerta({ mensagem, tipo });
      setTimeout(() => {
        setAlerta({ mensagem: '', tipo: null });
      }, 3000);
    };

    const { userId } = useAuth();
    
    const chatEndRef = useRef<HTMLDivElement>(null); //isto é para saber o scroll

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [mensagem]);

    //função que vai buscar as mensagens do chat apenas
    const fetchMensagens = useCallback(async () => {
        if (!eventoID) return;
        const token = localStorage.getItem("authToken");
        try {
            const chat = await axios.get(`http://localhost:3000/evento/${eventoID}/mensagem`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMensagem(chat.data[0]?.mensagens ?? []);
        } 
        catch (error) {
            console.error("Erro ao atualizar mensagens de forma silenciosa:", error);
        }
    }, [eventoID]);

    //função que vai buscar todo o evento
    const fetchEvento = useCallback(async () => {
        if (!eventoID) return;
        const token = localStorage.getItem("authToken");

        try {
            setLoading(true);
            
            const [eventoRes, chatRes, usernameRes] = await Promise.all([
                axios.get(`http://localhost:3000/evento/${eventoID}`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`http://localhost:3000/evento/${eventoID}/mensagem`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`http://localhost:3000/utilizador/${userId}`,{
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            setEvento(eventoRes.data);
            setMensagem(chatRes.data[0]?.mensagens ?? []);
            setUsername(usernameRes.data.nome);
        } 
        catch (error) {
            console.error("Erro ao carregar o evento: ", error);
            mostrarAlerta("Erro ao carregar o evento", "erro");
        } 
        finally {
            setLoading(false);
        }
    }, [eventoID, userId]);

    useEffect(() => { fetchEvento(); }, [fetchEvento]);

    //timeout para ir buscar as mensagens
    useEffect(() => {
        if (loading || !evento) return;

        const interval = setInterval(() => {
            fetchMensagens();
        }, 4000);

        return () => clearInterval(interval);
    }, [fetchMensagens, loading, evento]);

    //função handler que envia as mensagens para o servidor(tá com um delay pequenino)
    const handleEnviarMensagem = async () => {
        const mensagemParaEnviar = inputMensagem.trim();
        if (!mensagemParaEnviar) return;
        
        setInputMensagem(''); //limpa

        try {
            const token = localStorage.getItem("authToken");
            
            //vai adicionar a mensagem à base de dados
            const res = await axios.post(`http://localhost:3000/evento/${eventoID}/mensagem`, {
                utilizador_id: userId,
                nome: username,
                mensagem: mensagemParaEnviar 
            }, 
            {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.data && !res.data.mensagens) {
                setMensagem(prev => [...prev, res.data]);
            } 
            else {
                const mensagensAtualizadas = res.data?.mensagens ?? res.data[0]?.mensagens;
                if (mensagensAtualizadas) {
                    setMensagem(mensagensAtualizadas);
                } else {
                    fetchMensagens();
                }
            }
        } 
        catch (error) {
            console.error("Erro ao enviar mensagem", error);
            mostrarAlerta("Não foi possível enviar a mensagem. Tenta novamente.", "erro");
            setInputMensagem(mensagemParaEnviar);
        }
    };

    if (loading) return (
        <div className="text-center animate-pulse py-20 text-lg font-semibold" style={{ color: BROWN }}>
            A carregar evento...
        </div>
    );

    if (!evento) return (
        <div className="text-center py-20 font-semibold" style={{ color: BROWN }}>
            Evento não encontrado.
        </div>
    );

    return (
        <div className="w-full min-h-screen imagem-bgcolmeia px-6 py-8">
            <button
                onClick={onVoltar}
                className="flex items-center gap-2 mb-6 text-sm font-bold rounded-full px-4 py-2 border-2 transition-all duration-150 hover:-translate-x-1 cursor-pointer"
                style={{ borderColor: BROWN, color: BROWN, background: YELLOW }}>
                Voltar
            </button>
            <div className="flex gap-6 items-start">
                <div
                    className="flex flex-col flex-1 min-w-0 rounded-2xl border-2 overflow-hidden"
                    style={{ background: YELLOW, borderColor: BROWN, boxShadow: `4px 4px 0px ${BROWN}` }}>
                    <div
                        className="px-5 py-4 border-b-2 font-bold text-lg"
                        style={{ borderColor: BROWN, color: BROWN, background: YELLOW_2 }}>
                        {evento.nome}
                    </div>
                    {/*Mensagens*/}
                    <div className="flex flex-col gap-3 p-5 h-[450px] flex-1 overflow-y-auto">
                        {evento.status === 'agendado' && (
                            <div className="flex flex-col items-center justify-center flex-1 gap-2 py-16 opacity-80">
                                <span className="text-4xl">🕐</span>
                                <p className="text-sm font-semibold text-center" style={{ color: BROWN }}>
                                    Este evento ainda não começou.<br />Volta mais tarde!
                                </p>
                            </div>
                        )}
                        {evento.status === 'terminado' && (
                            <div className="flex flex-col items-center justify-center flex-1 gap-2 py-16 opacity-80">
                                <span className="text-4xl">🐓</span>
                                <p className="text-sm font-semibold text-center" style={{ color: BROWN }}>
                                    Este evento já terminou.<br />O chat está fechado.
                                </p>
                            </div>
                        )}
                        {evento.status === 'ativo' && (
                            <>
                                {mensagem.length === 0 && (
                                    <div className="flex flex-col items-center justify-center flex-1 gap-2 py-16 opacity-60">
                                        <span className="text-4xl">🐝</span>
                                        <p className="text-sm font-semibold text-center" style={{ color: BROWN }}>
                                            Ainda não há mensagens.<br />Começa a conversa!
                                        </p>
                                    </div>
                                )}
                                {mensagem.map((m, i) => {
                                    //isto verifica se a mensagem é minha
                                    const eMinha = m.nome === username;

                                    return (
                                        <div
                                            key={`msg-${m.id}-${i}`}
                                            className={`flex flex-col gap-0.5 max-w-[75%] ${eMinha ? 'self-end items-end' : 'self-start items-start'}`}>
                                            {!eMinha && (
                                                <span className="text-xs font-bold" style={{ color: BROWN }}>
                                                    {m.nome}
                                                </span>
                                            )}
                                            <div
                                                className={`rounded-2xl px-4 py-2 text-sm font-semibold break-words border-2 ${
                                                    eMinha ? 'rounded-tr-none text-white' : 'rounded-tl-none'}`}
                                                style={{
                                                    background: eMinha ? BROWN : YELLOW_2,
                                                    color: eMinha ? YELLOW : BROWN,
                                                    borderColor: BROWN
                                                }}>
                                                {m.mensagem}
                                            </div>
                                        </div>
                                    );
                                })}
                            </>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                    {/*input da mensagem*/}
                    <div className="flex gap-3 px-5 py-4 border-t-2" style={{ borderColor: BROWN }}>
                        <input
                            type="text"
                            placeholder={evento.status === 'ativo' ? "Escreve uma mensagem..." : "Chat indisponível"}
                            value={inputMensagem}
                            disabled={evento.status !== 'ativo'}
                            onChange={e => setInputMensagem(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleEnviarMensagem()}
                            className="flex-1 rounded-full px-4 py-2 text-sm font-semibold border-2 outline-none transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                                background: `${YELLOW}88`,
                                borderColor: BROWN,
                                color: BROWN,
                                boxShadow: `2px 2px 0px ${BROWN}`,
                            }}
                        />
                        <button
                            onClick={handleEnviarMensagem}
                            disabled={evento.status !== 'ativo'}
                            className="rounded-full px-5 py-2 text-sm font-bold border-2 transition-all duration-150 active:scale-95 hover:opacity-80 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ background: BROWN, color: YELLOW, borderColor: BROWN }}>
                            Enviar
                        </button>
                    </div>
                </div>

                {/*coluna direita*/}
                <div
                    className="w-80 shrink-0 rounded-2xl border-2 overflow-hidden"
                    style={{ background: YELLOW, borderColor: BROWN, boxShadow: `4px 4px 0px ${BROWN}` }}>
                    <div
                        className="px-5 py-4 border-b-2 font-bold text-sm uppercase tracking-widest"
                        style={{ borderColor: BROWN, color: YELLOW, background: BROWN }}>
                        Informações
                    </div>
                    <div className="p-5 flex flex-col gap-5">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: BROWN }}>
                                Evento
                            </p>
                            <p className="text-base font-bold" style={{ color: BROWN }}>{evento.nome}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: BROWN }}>
                                Estado
                            </p>
                            <span
                                className="inline-block text-xs font-bold px-3 py-1 rounded-full border-2"
                                style={{ borderColor: BROWN, color: BROWN, background: YELLOW_2 }}>
                                {evento.status}
                            </span>
                        </div>
                        <div className="border-t pt-4" style={{ borderColor: `${BROWN}44` }}>
                            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: BROWN }}>
                                Data de início
                            </p>
                            <p className="text-sm font-semibold" style={{ color: BROWN }}>
                                {new Date(evento.data_inicio).toLocaleDateString('pt-PT', {
                                    day: '2-digit', month: 'long', year: 'numeric',
                                    hour: '2-digit', minute: '2-digit'
                                })}
                            </p>
                        </div>
                        <div className="border-t pt-4" style={{ borderColor: `${BROWN}44` }}>
                            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: BROWN }}>
                                Duração
                            </p>
                            <p className="text-sm font-semibold" style={{ color: BROWN }}>
                                {evento.duracao >= 60
                                    ? `${Math.floor(evento.duracao / 60)}h${evento.duracao % 60 > 0 ? ` ${evento.duracao % 60}min` : ''}`
                                    : `${evento.duracao} min`
                                }
                            </p>
                        </div>
                    </div>
                </div>
            </div>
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
        </div>
    );
};
