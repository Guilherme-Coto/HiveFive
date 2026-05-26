import { useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';

interface Props {
  onRegistar: () => void;
}

interface AlertaState {
  mensagem: string;
  tipo: 'sucesso' | 'erro' | null;
}

export const Registo = ({ onRegistar }: Props) => {
  const [nome, setNome] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [avatar, setAvatar] = useState<File | null>(null);

  const [alerta, setAlerta] = useState<AlertaState>({ mensagem: '', tipo: null });

  const mostrarAlerta = (mensagem: string, tipo: 'sucesso' | 'erro') => {
    setAlerta({ mensagem, tipo });
    setTimeout(() => {
      setAlerta({ mensagem: '', tipo: null });
    }, 4000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('nome', nome);
    formData.append('email', email);
    formData.append('password', password);
    if (avatar) formData.append('avatar', avatar);
    
    try {
      await axios.post(`http://localhost:3000/utilizador/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      mostrarAlerta('Conta criada com sucesso! Bem-vindo ao Hive Five 🐝', 'sucesso');

      setTimeout(() => {
        onRegistar();
      }, 1500);
    }catch (error: any) {
      console.error('Erro ao criar utilizador:', error);

      if (error.response && error.response.data) {
        const data = error.response.data;

       if (Array.isArray(data.message)) {
          mostrarAlerta(data.message.join(' | '), 'erro');
        }
        else if (typeof data.message === 'string') {
          mostrarAlerta(data.message, 'erro');
        }
        else {
          mostrarAlerta(data.error || 'Erro nos dados introduzidos.', 'erro');
        }
      } else {
        mostrarAlerta('Não foi possível conectar ao servidor🐓', 'erro');
      }
      setEmail('');
      setPassword('');
      setNome('');
    }
  };

  return (<div className="flex justify-center items-center py-10 px-10">
    <div className="bg-[#f7e9a1] w-full py-[70px] px-20 shadow-sm rounded-lg w-[60vh] h-[70vh]">
      <h2 className="titulo flex justify-center" style={{ color: "#cf391f" }}>Registar</h2>
      <form onSubmit={handleSubmit}>
        <div >
          <label htmlFor="nome" className="texto" style={{ fontWeight: "bold"}}>Nome:</label>
          <input 
            id="nome"
            type="text" 
            value={nome} 
            onChange={(e) => setNome(e.target.value)} 
            required 
        />
        </div>
        <div>
          <label htmlFor="email" className="texto" style={{ fontWeight: "bold"}}>Email:</label>
          <input 
            id="email"
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label htmlFor="password" className="texto" style={{ fontWeight: "bold"}}>Password:</label>
          <input 
            id="password"
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label className="texto block mb-1" style={{ fontWeight: "bold" }}>Foto de Perfil:</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatar(e.target.files?.[0] || null)}
            className="w-full texto text-sm text-[#4f3119] file
              /* Estilo da caixa */
              p-2 border-2 border-[#bdbdbb] rounded-lg bg-[rgba(255,255,255,0.8)] outline-none transition-all duration-300
              "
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