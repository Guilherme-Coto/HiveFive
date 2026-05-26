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
  user: any | null;
  login: (email?: string, password?: string) => Promise<LoginResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(() => {
      const saved = localStorage.getItem('userData');
      return saved ? JSON.parse(saved) : null;
    });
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
      const carregarDadosUtilizador = async () => {
        const token = localStorage.getItem('authToken');
        if (token && !user) {
          try {
            const response = await api.get(`/utilizador/${userId}`);
            setUser(response.data); 
          } catch (error) {
            console.error("Erro ao recuperar perfil:", error);
          }
        }
      };
      carregarDadosUtilizador();
    }, [token, userId]);

  const login = async (email?: string, password?: string): Promise<boolean> => {
    try {
      const response = await api.post('/utilizador/login', { "email": email, "password": password });
      const { token, user } = response.data;
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (!token) {
        throw new Error('Token não recebido da API');
      }
      localStorage.setItem('authToken', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUserId(payload.id); 
      setToken(token);
      setUser(user.utilizador);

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
    <AuthContext.Provider value={{ token, user, userId, login, logout }}>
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