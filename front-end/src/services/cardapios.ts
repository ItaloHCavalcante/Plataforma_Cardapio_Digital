import api from './api';

export const modelos = {
  CLASSICO: { nome: 'Clássico', texto: 'Lista numerada em papel claro. Ideal para imprimir.' },
  BISTRO: { nome: 'Bistrô', texto: 'Capa panorâmica, fundo escuro e fotos redondas.' },
  GALERIA: { nome: 'Galeria', texto: 'Fotos grandes e uma vitrine em tons de verde.' },
};
export type Modelo = keyof typeof modelos;
export interface Cardapio {
  codigo: string;
  modelo: Modelo;
  estabelecimentoId: number;
  estabelecimento: { nome: string; capaUrl: string | null };
}

export const cardapios = {
  async listar() {
    return (await api.get<Cardapio[]>('/cardapios')).data;
  },
  async previa(estabelecimentoId: number, modelo: Modelo, signal: AbortSignal) {
    const resposta = await api.post<{html: string}>('/cardapios/previa', { estabelecimentoId, modelo }, { signal });
    return resposta.data.html;
  },
  async salvar(estabelecimentoId: number, modelo: Modelo) {
    return (await api.post<{codigo: string}>('/cardapios', { estabelecimentoId, modelo })).data;
  },
  excluir(codigo: string) {
    return api.delete('/cardapios/' + codigo);
  },
  async baixar(menu: Cardapio) {
    const resposta = await api.get<Blob>('/cardapios/' + menu.codigo + '/pdf', { responseType: 'blob' });
    const url = URL.createObjectURL(resposta.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cardapio-' + menu.estabelecimentoId + '-' + menu.modelo.toLowerCase() + '.pdf';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  },
};
