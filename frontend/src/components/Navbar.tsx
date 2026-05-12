import { useState } from 'react';

interface NavbarProps {
    setView: (view: string) => void;
    currentView: string;
}

export const Navbar = ({ setView, currentView }: NavbarProps) => {
    const [isOpen, setIsOpen] = useState(false);

    const navItems = [
        { id: 'home', label: 'Início' },
        { id: 'login', label: 'Login' },
        { id: 'registo', label: 'registo'},
        { id: 'comunidade_list', label: 'Comunidades'},
        { id: 'comunidade_create', label: 'Criar Comunidade'},
        { id: 'comunidade_user', label: 'Minhas Comunidades'}
    ];

    const handleNavClick = (id: string) => {
        setView(id);
        setIsOpen(false);
    };

    return (
        <>
            <nav className="flex items-center justify-between px-6 py-4 text-[#4f3119] sticky top-0 z-40 bg-[#f7e9a1]">
                <h1 className="font-climate text-2xl tracking-tighter">HIVE FIVE</h1>

                <button
                    onClick={() => setIsOpen(true)}
                    className="text-3xl p-2 hover:scale-110 transition-transform"
                    aria-label="Abrir menu"
                >
                    ☰
                </button>
            </nav>

            <div className={`
                 titulo fixed top-0 right-0 h-full w-72 bg-[#f7e9a1]
                transform transition-transform duration-300 ease-in-out z-50 p-10
                ${isOpen ? 'translate-x-0' : 'translate-x-full'}
            `}>

                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-8 right-8 text-2xl font-bold text-[#4f3119]"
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