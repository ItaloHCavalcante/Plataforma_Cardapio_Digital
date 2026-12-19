import type { Endereco } from '../validators/userValidator';
import prisma from '../db/prisma';
import { Pedido, StatusPedido } from '../../generated/prisma';

interface ItemInput {
    produtoId: number;
    quantidade: number;
}

interface PedidoCreateInput {
    usuarioId: number;
    estabelecimentoId: number;
    itens: ItemInput[];
    endereco?: Endereco;
    mesa?: string;
}

export class DestinoInvalido extends Error {}

export class PedidoService {

    async createPedido(data: PedidoCreateInput): Promise<Pedido> {
        
        const { usuarioId, estabelecimentoId, itens, endereco, mesa } = data;
        
        const novoPedido = await prisma.$transaction(async (tx) => {
            const loja = await tx.estabelecimento.findUnique({
                where: { id: estabelecimentoId, ativo: true },
                select: { deliveryAtivo: true, mesas: true },
            });
            if (!loja) throw new DestinoInvalido('Restaurante indisponível.');
            let destino: string | null = null;
            if (loja.deliveryAtivo) {
                if (mesa !== undefined) throw new DestinoInvalido('O restaurante está em delivery. Atualize o carrinho.');
                const entrega = endereco ?? await tx.enderecoCliente.findUnique({ where: { usuarioId } });
                if (!entrega) throw new DestinoInvalido('Cadastre um endereço ou informe outro para este pedido.');
                destino = `${entrega.rua}, ${entrega.numero} — ${entrega.bairro}, ${entrega.cidade}`;
            } else if (endereco || !mesa || !loja.mesas.includes(mesa)) {
                throw new DestinoInvalido('Delivery desativado. Atualize o carrinho e escolha uma mesa disponível.');
            }
            let totalGeral = 0;
            const itensDoPedidoParaCriar = [];

            for (const item of itens) {
                const produto = await tx.produto.findUnique({
                    where: { id: item.produtoId, ativo: true, estabelecimento: { ativo: true } },
                    select: { preco: true, estabelecimentoId: true }
                });

                if (!produto || produto.estabelecimentoId !== estabelecimentoId) {
                    throw new Error(`Produto com ID ${item.produtoId} não foi encontrado ou não pertence a este estabelecimento.`);
                }

                const precoUnitario = produto.preco; 
                totalGeral += precoUnitario * item.quantidade;

                itensDoPedidoParaCriar.push({
                    produtoId: item.produtoId,
                    quantidade: item.quantidade,
                    precoUnitario: precoUnitario,
                });
            }

            const pedido = await tx.pedido.create({
                data: {
                    usuarioId: usuarioId,
                    estabelecimentoId: estabelecimentoId,
                    endereco: destino,
                    mesa,
                    total: totalGeral,
                    status: StatusPedido.PENDENTE,
                }
            });

            const itensComPedidoId = itensDoPedidoParaCriar.map(item => ({
                ...item,
                pedidoId: pedido.id,
            }));

            await tx.pedidoItem.createMany({
                data: itensComPedidoId,
            });

            if (endereco) {
                await tx.enderecoCliente.upsert({
                    where: { usuarioId },
                    create: { usuarioId, ...endereco },
                    update: endereco,
                });
            }

            return pedido;
        });

        return novoPedido; 
    }

    async findPedidosByUsuario(usuarioId: number): Promise<Pedido[]> {
        return prisma.pedido.findMany({
            where: { usuarioId },
            include: {
                itens: {
                    include: {
                        produto: {
                            select: { nome: true }
                        }
                    }
                },
                estabelecimento: {
                    select: { nome: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async cancelarPedido(pedidoId: number, usuarioClienteId: number): Promise<Pedido> {
        const pedido = await prisma.pedido.findUnique({
            where: { id: pedidoId },
        });

        if (!pedido) {
            throw new Error('Pedido não encontrado.');
        }

        if (pedido.usuarioId !== usuarioClienteId) {
            throw new Error('Permissão negada. Você só pode cancelar seus próprios pedidos.');
        }

        if (pedido.status !== StatusPedido.PENDENTE) {
            throw new Error('Não é possível cancelar um pedido que já está em preparo ou foi concluído.');
        }

        return prisma.pedido.update({
            where: { id: pedidoId },
            data: { status: StatusPedido.CANCELADO },
        });
    }

    async findPedidoByEstabelecimento(estabelecimentoId: number, usuarioDonoId: number): Promise<Pedido[]> {
        const estabelecimento = await prisma.estabelecimento.findUnique({
            where: { id: estabelecimentoId, ativo: true },
            select: { usuarioId: true}
        });

        if (!estabelecimento) {
            throw new Error('Estabelecimento não encontrado.');
        }

        if (estabelecimento.usuarioId !== usuarioDonoId) {
            throw new Error('Permissão negada. Você só pode acessar pedidos do seu prórpio estabelecimento.');
        }

        return prisma.pedido.findMany({
            where: { estabelecimentoId},
            include: {
                usuario: {
                    select: { nome: true}
                },
                itens: {
                    include: {
                        produto: {
                            select: { nome: true}
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async updateStatusPedido(pedidoId: number, novoStatus: StatusPedido, usuarioDonoId: number): Promise<Pedido> {
        const pedido = await prisma.pedido.findUnique({
            where: { id: pedidoId, estabelecimento: { ativo: true } },
            select: {
                status: true,
                estabelecimento: {
                    select: { usuarioId: true }
                }
            }
        });

        if (!pedido) {
            throw new Error('Pedido não encontrado.');
        }

        if (pedido.estabelecimento.usuarioId !== usuarioDonoId) {
            throw new Error('Permissão negada. Você só pode atualizar pedidos do seu próprio estabelecimento.');
        }

        if (pedido.status === StatusPedido.CANCELADO || pedido.status === StatusPedido.CONCLUIDO) {
            throw new Error('Não é possível atualizar o status de um pedido que foi cancelado ou concluído.');
        }

        return prisma.pedido.update({
            where: {id: pedidoId },
            data: { status: novoStatus },
        });
    }
}