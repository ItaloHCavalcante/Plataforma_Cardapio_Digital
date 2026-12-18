import { Request, Response } from 'express';
import { enderecoSchema } from '../validators/userValidator';
import { StatusPedido } from '../../generated/prisma';
import { PedidoService } from '../services/pedidoService';

const pedidoService = new PedidoService();

interface AuthRequest extends Request {
    user?: { id: number };
}

export class PedidoController {

    async create(req: AuthRequest, res: Response): Promise<Response> {
        const { estabelecimentoId, itens } = req.body;
        const entrega = enderecoSchema.optional().safeParse(req.body.endereco);
        if (!entrega.success) {
            return res.status(400).json({ message: 'Preencha cidade, bairro, rua e número para a entrega.' });
        }

        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }
        const usuarioId = req.user.id;

        if (!Number.isInteger(estabelecimentoId) || !itens || !Array.isArray(itens) || itens.length === 0 || itens.some(i => !Number.isSafeInteger(i?.quantidade) || i.quantidade < 1 || !Number.isInteger(i.produtoId))) {
            return res.status(400).json({ message: 'Informe o estabelecimento e os itens do pedido.' });
       }

        try {
            const novoPedido = await pedidoService.createPedido({ usuarioId, estabelecimentoId, itens, endereco: entrega.data });
            return res.status(201).json(novoPedido);
        } catch (error) {
            if (error instanceof Error && error.message === 'Endereço não cadastrado.') {
                return res.status(400).json({ message: 'Cadastre um endereço ou informe outro para este pedido.' });
            }

            if (error instanceof Error) {
                if (error.message.includes('Produto com ID')) {
                    return res.status(404).json({ message: error.message });
                }
                return res.status(500).json({ message: 'Erro ao criar pedido.' });
            }
            return res.status(500).json({ message: 'Um erro inesperado ocorreu ao criar o pedido.' });
        }
    }

    async findAllByUser(req: AuthRequest, res: Response): Promise<Response> {
        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }
        const usuarioId = req.user.id;

        try {
            const pedidos = await pedidoService.findPedidosByUsuario(usuarioId);
            return res.status(200).json(pedidos);
        } catch (error) {
            return res.status(500).json({ message: 'Erro interno ao listar pedidos.' });
        }
    }

    async cancelar(req: AuthRequest, res: Response): Promise<Response> {
        const pedidoId = parseInt(req.params.id);

        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado. Faça o login para continuar.' });
        }
        const usuarioClienteId = req.user.id;

        try {
            const pedidoCancelado = await pedidoService.cancelarPedido(pedidoId, usuarioClienteId);
            return res.status(200).json(pedidoCancelado);
        } catch (error) {
            if (error instanceof Error) {
                if (error.message.includes('não encontrado')) {
                    return res.status(404).json({ message: error.message });
                }
                if (error.message.includes('Permissão negada')) {
                    return res.status(403).json({ message: error.message });
                }
                if (error.message.includes('Não é possível cancelar')) {
                    return res.status(400).json({ message: error.message });
                }
            }
            return res.status(500).json({ message: 'Um erro inesperado ocorreu ao cancelar o pedido.' });
        }
    }

    async findAllByEstabelecimento(req: AuthRequest, res: Response): Promise<Response> {
        const {id} = req.query;

        if (!req.user) {
            return res.status(401).json({message: 'Acesso não autorizado.'});
        }

        if (!id) {
            return res.status(400).json({message: 'O parâmetro estabelecimentoId é obrigatório.'});
        }

        const usuarioDonoId = req.user.id;
        const estabelecimentoId = parseInt(id as string);

        try {
            const pedidos = await pedidoService.findPedidoByEstabelecimento(estabelecimentoId, usuarioDonoId);
            return res.status(200).json(pedidos);
        } catch (error) {
            if (error instanceof Error) {
                if (error.message.includes('Estabelecimento não encontrado')) return res.status(404).json({message: error.message});
                if (error.message.includes('Permissão negada')) return res.status(403).json({message: error.message});
            }
            return res.status(500).json({message: 'Erro interno ao listar pedidos do estabelecimento.'});
        }
    }

    async updateStatus(req: AuthRequest, res: Response): Promise<Response> {
        const pedidoId = parseInt(req.params.id);
        const { status } = req.body;

        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }

        if (!status || !Object.values(StatusPedido).includes(status)) {
            return res.status(400).json({ message: 'Status inválido ou não fornecido.' });
        }

        const usuarioDonoId = req.user.id;

        try{
            const pedidoAtualizado = await pedidoService.updateStatusPedido(pedidoId, status, usuarioDonoId);
            return res.status(200).json(pedidoAtualizado);
        } catch (error) {
            if (error instanceof Error) {
                if (error.message.includes('Pedido não encontrado')) return res.status(404).json({ message: error.message });
                if (error.message.includes('Permissão negada')) return res.status(403).json({ message: error.message });
                if (error.message.includes('Não é possível alterar')) return res.status(400).json({ message: error.message });
            }
            return res.status(500).json({ message: 'Erro interno ao atualizar status do pedido.' });
        }
    }
}