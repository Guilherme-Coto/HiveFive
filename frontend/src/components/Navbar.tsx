interface NavbarProps {
    setView: (view: string) => void;
    currentView: string;
}

export const Navbar = ({ setView, currentView }: NavbarProps) => {
    const navItems = [
        { id: 'home', label: 'Início' },
        { id: 'countries', label: 'Países' },
        { id: 'books', label: 'Meus Livros'},
    ];

    return (
        <nav className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white shadow-lg sticky top-0 z-50">
        <h1 className="text-xl font-bold tracking-tight text-blue-400">ASW Portal</h1>
        <div className="flex gap-2">
            {navItems.map(({ id, label }) => (
            <button
                key={id}
                onClick={() => setView(id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                duration-200
                ${currentView === id
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
                >
                {label}
            </button>
            ))}
        </div>
        </nav>
    );
};