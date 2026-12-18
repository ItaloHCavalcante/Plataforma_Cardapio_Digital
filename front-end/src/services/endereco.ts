import api from './api';

export interface Endereco {
  cidade: string;
  bairro: string;
  rua: string;
  numero: string;
}

export function lerEndereco(form: FormData): Endereco {
  const campo = (nome: keyof Endereco) => String(form.get(nome) ?? '').trim();
  return { cidade: campo('cidade'), bairro: campo('bairro'), rua: campo('rua'), numero: campo('numero') };
}

export async function meuEndereco() {
  const { data } = await api.get<{ endereco: Endereco | null }>('/usuarios/profile');
  return data.endereco;
}

export async function salvarEndereco(endereco: Endereco) {
  return api.put('/usuarios/profile/endereco', endereco);
}
