import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/', //servidor de backend
});

//Intercetor que vai buscar o tooken
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const isLoginRequest = error.config && error.config.url && error.config.url.includes('/utilizador/login');
    if (error.response && error.response.status === 401 && !isLoginRequest) {
      localStorage.removeItem('authToken'); // Limpa o token inválido
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);
export default api;