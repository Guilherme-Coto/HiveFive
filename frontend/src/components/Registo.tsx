import { useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';

interface Props {
  onRegistar: () => void;
}

export const Registo = ({ onRegistar }: Props) => {
  const [nome, setNome] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    axios.post(`http://localhost:3000/utilizador/`, 
      { nome: nome,
        email: email,
        password: password,
        avatar: ''
    },)
    .then(() => {
      alert('Registo com sucesso');
      onRegistar();
    })
    .catch(error => {
      console.error('Erro ao criar utilizador:', error);
      alert('Erro ao criar utilizador.');
    });

  };

  return (<div className="flex justify-center items-center py-10 px-10">
    <div className="bg-[#f7e9a1] w-full py-[70px] px-20 shadow-sm rounded-lg w-[60vh] h-[60vh]">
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