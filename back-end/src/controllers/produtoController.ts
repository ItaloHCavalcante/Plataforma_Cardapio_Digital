import { avisarCardapios } from '../cardapios/eventos';
import { Request, Response } from 'express';
import { ProdutoService } from '../services/produtoService';

const produtoService = new ProdutoService();
interface AuthRequest extends Request {
    user?: { id: number };
}

export class ProdutoController {

    async create(req: AuthRequest, res: Response): Promise<Response> {
        const { nome, descricao, preco, estabelecimentoId, imagemUrl } = req.body;

        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }
        const usuarioDonoId = req.user.id;

        try {
            if (!nome || !Number.isFinite(preco) || preco <= 0 || !Number.isInteger(estabelecimentoId)) {
                return res.status(400).json({ message: 'Nome, preço e estabelecimentoId são obrigatórios.' });
            }

            const novoProduto = await produtoService.createProduto({ nome, descricao, preco, estabelecimentoId, imagemUrl }, usuarioDonoId);
            avisarCardapios(novoProduto.estabelecimentoId);
            return res.status(201).json(novoProduto);

        } catch (error) {
            if (error instanceof Error) {
                if (error.message.includes('Permissão negada')) return res.status(403).json({ message: error.message });
                if (error.message.includes('não encontrado')) return res.status(404).json({ message: error.message });
            }
            return res.status(500).json({ message: 'Um erro inesperado ocorreu ao criar o produto.' });
        }
    }

    async update(req: AuthRequest, res: Response): Promise<Response> {
        const produtoId = parseInt(req.params.id);
        const { nome, descricao, preco, imagemUrl } = req.body;
        
        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }
        const usuarioDonoId = req.user.id;
        
        try {
            const produtoAtualizado = await produtoService.updateProduto(produtoId, { nome, descricao, preco, imagemUrl }, usuarioDonoId);
            avisarCardapios(produtoAtualizado.estabelecimentoId);
            return res.status(200).json(produtoAtualizado);
        } catch (error) {
            if (error instanceof Error) {
                if (error.message.includes('Permissão negada')) return res.status(403).json({ message: error.message });
                if (error.message.includes('não encontrado')) return res.status(404).json({ message: error.message });
            }
            return res.status(500).json({ message: 'Um erro inesperado ocorreu.' });
        }
    }

    async delete(req: AuthRequest, res: Response): Promise<Response> {
        const produtoId = parseInt(req.params.id);

        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }
        const usuarioDonoId = req.user.id;

        try {
            const removido = await produtoService.deleteProduto(produtoId, res.locals.user);
            avisarCardapios(removido.estabelecimentoId);
            return res.status(204).send(); 
        } catch (error) {
            if (error instanceof Error) {
                if (error.message.includes('Permissão negada')) return res.status(403).json({ message: error.message });
                if (error.message.includes('não encontrado')) return res.status(404).json({ message: error.message });
            }
            return res.status(500).json({ message: 'Um erro inesperado ocorreu.' });
        }
    }

    async findById(req: Request, res: Response): Promise<Response> {
        const produtoId = parseInt(req.params.id);

        try {
            const produto = await produtoService.findProdutoById(produtoId, res.locals.user);
            if (!produto) {
                return res.status(404).json({ message: 'Produto não encontrado.' });
            }
            return res.status(200).json(produto);
        } catch (error) {
            return res.status(500).json({ message: 'Erro interno ao buscar produto.' });
        }
    }

    async buscar(req: Request, res: Response): Promise<Response> {
        const termo = typeof req.query.q === 'string' ? req.query.q.trim() : '';
        if (!termo) return res.status(400).json({ message: 'Informe um termo de busca.' });

        try {
            return res.json(await produtoService.buscarPorNome(termo, res.locals.user));
        } catch {
            return res.status(500).json({ message: 'Erro ao buscar produtos.' });
        }
    }

    async listByEstabelecimento(req: Request, res: Response): Promise<Response> {
        const { estabelecimentoId } = req.query;

        if (!estabelecimentoId) {
            return res.status(400).json({ message: 'O ID do estabelecimento é obrigatório.' });
        }

        try {
            const produtos = await produtoService.findProdutosByEstabelecimento(Number(estabelecimentoId), res.locals.user);
            return res.status(200).json(produtos);
        } catch (error) {
            return res.status(500).json({ message: 'Erro interno ao listar produtos.' });
        }
    }
}