import { useState } from 'react';

interface NavbarProps {
    setView: (view: string) => void;
    currentView: string;
    isLoggedIn: boolean;
    userAvatar?: string;
    onLogout: () => void;
}

export const Navbar = ({ setView, currentView, isLoggedIn, userAvatar, onLogout }: NavbarProps) => {
    const [isOpen, setIsOpen] = useState(false);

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
            { id: 'notificacoes', label: 'Notificações' },
            { id: 'denuncias', label: 'Denúncias' },
            { id: 'denuncias_recebidas', label: 'Denúncias Contra Mim' },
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

    return (
        <>
            <nav className="flex items-center justify-between px-6 py-4 text-[#4f3119] sticky top-0 z-40 bg-[#f7e9a1]">
                <h1 className="font-climate text-2xl tracking-tighter">HIVE FIVE</h1>

                <div className="flex items-center gap-4">

                    {isLoggedIn && (
                        <button
                            onClick={() => setView('perfil')}
                            className="w-10 h-10 rounded-full border-2 border-[#4f3119] flex items-center justify-center overflow-hidden hover:scale-105 transition-transform"
                            aria-label="Ver perfil"
                        >
                            {userAvatar ? (
                                <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" />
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

            <div className={`
                 titulo fixed top-0 right-0 h-full w-72 bg-[#f7e9a1]
                transform transition-transform duration-300 ease-in-out z-50 p-10
                ${isOpen ? 'translate-x-0' : 'translate-x-full'}
            `}>

                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-8 right-8 text-2xl font-bold text-[#4f3119] btn-fechar"
                >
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
                            style={{ letterSpacing: '0.1rem' }}
                        >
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
        </>
    );
};