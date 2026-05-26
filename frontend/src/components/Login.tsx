import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';

interface Props {
  onLogin: () => void;
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

export const Login = ({ onLogin }: Props) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  
  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const { login } = useAuth();

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 3000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const resultado = await login(email, password);

    if (resultado.sucesso) {
      mostrarAlerta("Sessão iniciada com sucesso! 🐝", "sucesso");
      onLogin()
    } else {
        const data = resultado.erroSwagger;

          if (data) {
            if (typeof data.message === 'string') {
              mostrarAlerta(data.message, 'erro');
            } else if (Array.isArray(data.message)) {
              mostrarAlerta(data.message.join(' | '), 'erro');
            } else {
              mostrarAlerta(data.error || 'Erro ao autenticar.', 'erro');
            }
          } else {
            mostrarAlerta("Credenciais incorretas ou servidor desligado! 🐓", "erro");
          }
          setEmail('');
          setPassword('');
        }
    };

  return (
    <div className="flex justify-center items-center py-10 px-10">
    <div className="bg-[#f7e9a1] w-full py-[70px] px-20 shadow-sm rounded-lg w-[60vh] h-[60vh]">
      <h2 className="titulo flex justify-center" style={{ color: "#cf391f" }}>Iniciar Sessão</h2>
      <form onSubmit={handleSubmit}>
        <div className="py-3">
          <label htmlFor="email" className="texto" style={{ fontWeight: "bold"}}>Email:</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="py-3">
          <label htmlFor="password" className="texto" style={{ fontWeight: "bold"}}>Password:</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="flex justify-center pt-10">
        <button type="submit" className="texto
              px-8 py-2
              bg-[#4f3119]
              text-[#fdf5d7]
              rounded-[10px]
              hover:text-[#4f3119] hover:bg-[#4f3119]/30 px-4 py-2 rounded-lg'
              transition-all duration-300
              font-marker text-lg
            ">Entrar </button>
            </div>
      </form>
    </div>
    {alerta.tipo && (
        <div className="fixed bottom-5 right-5 z-50 animate-slideUp">
          <div className={`px-6 py-4 rounded-xl border-4 shadow-[4px_4px_0px_0px_rgba(79,49,25,0.15)] text-base font-black flex items-center gap-3 transition-all duration-300 max-w-md ${
            alerta.tipo === 'sucesso'
              ? 'bg-[#f7e9a1] border-[#4f3119] text-[#4f3119]'
              : 'bg-[#f7e9a1] border-[#cf391f] text-[#cf391f]'
          }`}>
            <span className="text-xl shrink-0">{alerta.tipo === 'sucesso' ? '🐝' : '🐓'}</span>
            <span className="leading-snug">{alerta.mensagem}</span>
          </div>
        </div>
      )}
    </div>
  );
};