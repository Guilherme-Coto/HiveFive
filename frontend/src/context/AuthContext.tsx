import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import api from '../services/api';


interface LoginResult {
  sucesso: boolean;
  erroSwagger?: any;
}

interface AuthContextType {
  token: string | null;
  userId: number | null; //id do utilizador
  login: (email?: string, password?: string) => Promise<LoginResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => {
    const savedToken = localStorage.getItem('authToken');

    if (savedToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }

    return savedToken;
  });
  
  const [userId, setUserId] = useState<number | null>(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload?.id ?? null; 
    }
    return null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  }, [token]);

  const login = async (email?: string, password?: string): Promise<boolean> => {
    try {
      const response = await api.post('/utilizador/login', { "email": email, "password": password });
      console.log('Resposta da API:', response.data);
      const newToken = response.data.token;
      const payload = JSON.parse(atob(newToken.split('.')[1]));
      if (!newToken) {
        throw new Error('Token não recebido da API');
      }
      localStorage.setItem('authToken', newToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

      setUserId(payload.id); 
      setToken(newToken);

      return { sucesso: true };
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      localStorage.removeItem('authToken');
      delete api.defaults.headers.common['Authorization'];

      setToken(null);
      setUserId(null);
      return {
        sucesso: false,
        erroSwagger: error.response?.data
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    setUserId(null); 
  };

  return (
    <AuthContext.Provider value={{ token, userId, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};