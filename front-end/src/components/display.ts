import api from '../services/api';

export const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format;

export function foto(path?: string | null) {
  return path ? new URL(path, api.defaults.baseURL).href : undefined;
}
