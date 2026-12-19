import type { Endereco } from './endereco';
import api from './api';

export interface ItemPedido {
    produtoId: number;
    quantidade: number;
}

export interface PedidoInput {
    estabelecimentoId: number;
    itens: ItemPedido[];
    endereco?: Endereco;
    mesa?: string;
}

export interface Pedido {
    id: number;
    total: number;
    endereco: string | null;
    mesa: string | null;
    status: 'PENDENTE' | 'EM_PREPARO' | 'CONCLUIDO' | 'CANCELADO';
}

export interface PedidoDetalhado extends Pedido {
    createdAt: string;
    updatedAt: string;
    usuario?: { nome: string };
    estabelecimento?: { nome: string };
    itens: { id: number; quantidade: number; precoUnitario: number; produto: { nome: string } }[];
}

export const pedidoService = {
    criar: async (dados: PedidoInput) => {
        const response = await api.post('/pedidos', dados);
        return response.data;
    },

    listarMeus: async () => {
        const response = await api.get<PedidoDetalhado[]>('/pedidos');
        return response.data;
    },

    listarPorEstabelecimento: async (idEstabelecimento: number) => {
        const response = await api.get<PedidoDetalhado[]>(`/pedidos/estabelecimento?id=${idEstabelecimento}`);
        return response.data;
    },

    atualizarStatus: async (idPedido: number, status: string) => {
        const response = await api.patch(`/pedidos/${idPedido}/status`, {status});
        return response.data;
    }
}