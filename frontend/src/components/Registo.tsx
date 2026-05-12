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

  return (
    <div className="register-container">
      <h2>Registar</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="nome">Nome:</label>
          <input 
            id="nome"
            type="text" 
            value={nome} 
            onChange={(e) => setNome(e.target.value)} 
            required 
        />
        </div>
        <div>
          <label htmlFor="email">Email:</label>
          <input 
            id="email"
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label htmlFor="password">Password:</label>
          <input 
            id="password"
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>
        <button type="submit">Entrar</button>
      </form>
    </div>
  );
};