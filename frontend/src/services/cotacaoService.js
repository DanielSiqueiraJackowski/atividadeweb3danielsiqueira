
import api from './api';

export const consultarCotacoes = async () => {
  const response = await api.get('/cotacoes');
  return response.data.data || [];
};

export const salvarCotacoes = async () => {
  const response = await api.post('/cotacoes');
  return response.data.data || [];
};

export const listarHistorico = async () => {
  const response = await api.get('/cotacoes/historico');
  return response.data.data || [];
};
