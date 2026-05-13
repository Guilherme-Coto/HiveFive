import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';

interface Props {
  onLogin: () => void;
}

export const Login = ({ onLogin }: Props) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  
  const { login } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const success = await login(email, password);

    if (success) {
      alert("Credenciais corretas!");
      onLogin()
    } else {
      alert('Credenciais incorretas!');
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
    </div>
  );
};