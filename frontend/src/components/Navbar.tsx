import { useState, useRef, useEffect } from 'react';
import axios from 'axios';

interface NavbarProps {
    setView: (view: string) => void;
    currentView: string;
    isLoggedIn: boolean;
    userAvatar?: string;
    onLogout: () => void;
}

interface MensagemChat {
    role: 'user' | 'model';
    texto: string;
}

const YELLOW = '#FAEAA0';
const BROWN  = '#4f3119';
const YELLOW_2 = '#f8bc45';

export const Navbar = ({ setView, currentView, isLoggedIn, userAvatar, onLogout }: NavbarProps) => {
    const [isOpen, setIsOpen] = useState(false);

    //estado do chat de ajuda
    const [chatAberto, setChatAberto] = useState(false);
    const [mensagens, setMensagens] = useState<MensagemChat[]>([]);
    const [inputChat, setInputChat] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [historico, setHistorico] = useState<any[]>([]); // histórico para o gemini

    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => { scrollToBottom(); }, [mensagens]);

    const navItems = [
        { id: 'home', label: 'Início' },
        ...(!isLoggedIn ? [
            { id: 'login', label: 'Login' },
            { id: 'registo', label: 'Registo' }
        ] : []),
        { id: 'comunidade_list', label: 'Comunidades'},
        ...(isLoggedIn ? [
            { id: 'comunidade_create', label: 'Criar Comunidade' },
            { id: 'comunidade_user', label: 'Minhas Comunidades' },
            { id: 'votacoes', label: 'Votações' },
            { id: 'produtos', label: 'Produtos' },
            { id: 'logout', label: 'Sair' }
        ] : [])
    ];

    const handleNavClick = (id: string) => {
        if (id === 'logout') {
            onLogout();
        } else {
            setView(id);
        }
        setIsOpen(false);
    };

    //envia a mensagem para o gemini e guarda o histórico
    const handleEnviarChat = async () => {
        const texto = inputChat.trim();
        if (!texto || enviando) return;

        const novaMensagem: MensagemChat = { role: 'user', texto };
        setMensagens(prev => [...prev, novaMensagem]);
        setInputChat('');
        setEnviando(true);

        try {
            const token = localStorage.getItem("authToken");
            const res = await axios.post('http://localhost:3000/gemini/chat',
                { message: texto, history: historico },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setMensagens(prev => [...prev, { role: 'model', texto: res.data.text }]);
            setHistorico(res.data.history); // guarda o histórico atualizado para a próxima mensagem
        } catch (error) {
            setMensagens(prev => [...prev, { role: 'model', texto: 'Erro ao contactar o assistente. Tenta novamente! 🐝' }]);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            <nav className="flex items-center justify-between px-6 py-4 text-[#4f3119] sticky top-0 z-40 bg-[#f7e9a1]">
                <h1 className="font-climate text-2xl tracking-tighter">HIVE FIVE</h1>

                <div className="flex items-center gap-4">
                    {isLoggedIn && (
                        <button
                            onClick={() => setView('perfil')}
                            className="w-10 h-10 rounded-full border-2 border-[#4f3119] flex items-center justify-center overflow-hidden hover:scale-105 transition-transform"
                            aria-label="Ver perfil">
                            {userAvatar ? (
                                <img
                                    src={`http://localhost:3000${userAvatar}`}
                                    alt="Avatar"
                                    className="w-full h-full object-cover"/>
                            ) : (
                                <svg className="w-6 h-6 text-[#4f3119]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            )}
                        </button>
                    )}

                    <button
                        onClick={() => setIsOpen(true)}
                        className="text-3xl p-2 hover:scale-110 transition-transform"
                        aria-label="Abrir menu"
                    >
                        ☰
                    </button>
                </div>
            </nav>

            {/* ── Menu lateral ── */}
            <div className={`
                titulo fixed top-0 right-0 h-full w-72 bg-[#f7e9a1]
                transform transition-transform duration-300 ease-in-out z-50 p-10
                ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-8 right-8 text-2xl font-bold text-[#4f3119] btn-fechar">
                    ✕
                </button>
                <div className="flex flex-col gap-6 mt-16">
                    {navItems.map(({ id, label }) => (
                        <button
                            key={id}
                            onClick={() => handleNavClick(id)}
                            className={`text-left text-sm font-medium uppercase transition-all
                            ${currentView === id
                                ? 'text-[#f7e9a1] bg-[#4f3119] px-4 py-2 rounded-lg'
                                : 'text-[#4f3119] hover:bg-[#4f3119]/30 px-4 py-2 rounded-lg'
                            }`}
                            style={{ letterSpacing: '0.1rem' }}>
                            {label}
                        </button>
                    ))}
                </div>
            </div>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/10 backdrop-blur-[2px] z-[45]"
                    onClick={() => setIsOpen(false)}
                />
            )}
            {/*botão de ajuda*/}
            <button
                onClick={() => setChatAberto(prev => !prev)}
                className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full border-2 font-bold text-lg shadow-md transition-all duration-150 hover:scale-110 active:scale-95"
                style={{ background: BROWN, color: YELLOW, borderColor: BROWN, boxShadow: `3px 3px 0px ${YELLOW_2}` }}
                aria-label="Ajuda">
                ?
            </button>

            {/*chat de ajuda*/}
            {chatAberto && (
                <div
                    className="fixed bottom-22 right-6 z-50 w-80 rounded-2xl border-2 overflow-hidden flex flex-col"
                    style={{ background: YELLOW, borderColor: BROWN, boxShadow: `4px 4px 0px ${BROWN}`, maxHeight: '480px' }}
                >
                    {/**/}
                    <div
                        className="flex items-center justify-between px-4 py-3 border-b-2 font-bold text-sm"
                        style={{ background: YELLOW_2, borderColor: BROWN, color: BROWN }}>
                        <span>🐝 Abelhinha</span>
                        <button
                            onClick={() => setChatAberto(false)}
                            className="font-bold hover:opacity-60 transition-opacity"
                            style={{ color: BROWN }}>
                            ✕
                        </button>
                    </div>

                    {/*Mensagens*/}
                    <div className="flex flex-col gap-3 p-4 overflow-y-auto flex-1" style={{ minHeight: '280px' }}>
                        {mensagens.length === 0 && (
                            <div className="flex flex-col items-center justify-center gap-2 py-8 opacity-60">
                                <span className="text-3xl">🐝</span>
                                <p className="text-xs font-semibold text-center" style={{ color: BROWN }}>
                                    Olá! Sou o assistente do HiveFive.<br />Como posso ajudar?<br />
                                    (Este modelo utiliza a API do Gemini)
                                </p>
                            </div>
                        )}
                        {mensagens.map((m, i) => (
                            <div
                                key={i}
                                className={`flex flex-col gap-0.5 max-w-[85%] ${m.role === 'user' ? 'self-end items-end' : 'self-start items-start'}`}>
                                <div
                                    className={`rounded-2xl px-3 py-2 text-xs font-semibold break-words border-2 ${
                                        m.role === 'user' ? 'rounded-tr-none' : 'rounded-tl-none'
                                    }`}
                                    style={{
                                        background: m.role === 'user' ? BROWN : YELLOW_2,
                                        color: m.role === 'user' ? YELLOW : BROWN,
                                        borderColor: BROWN
                                    }}>
                                    {m.texto}
                                </div>
                            </div>
                        ))}
                        {/*Um loaderzinho enquanto o backend está a fazer os calculos*/}
                        {enviando && (
                            <div className="self-start">
                                <div
                                    className="rounded-2xl rounded-tl-none px-3 py-2 text-xs font-semibold border-2 animate-pulse"
                                    style={{ background: YELLOW_2, color: BROWN, borderColor: BROWN }}>
                                    🐝 a escrever...
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {/*Input*/}
                    <div className="flex gap-2 px-4 py-3 border-t-2" style={{ borderColor: BROWN }}>
                        <input
                            type="text"
                            placeholder="Escreve aqui..."
                            value={inputChat}
                            onChange={e => setInputChat(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleEnviarChat()}
                            disabled={enviando}
                            className="flex-1 rounded-full px-3 py-1.5 text-xs font-semibold border-2 outline-none transition-all disabled:opacity-50"
                            style={{ background: `${YELLOW}88`, borderColor: BROWN, color: BROWN }}
                        />
                        <button
                            onClick={handleEnviarChat}
                            disabled={enviando}
                            className="rounded-full px-3 py-1.5 text-xs font-bold border-2 transition-all active:scale-95 disabled:opacity-50"
                            style={{ background: BROWN, color: YELLOW, borderColor: BROWN }}>
                            →
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};
