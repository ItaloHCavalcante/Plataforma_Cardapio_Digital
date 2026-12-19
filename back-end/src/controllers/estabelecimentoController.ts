import { avisarCardapios } from '../cardapios/eventos';
import { Request, Response } from 'express';
import { EstabelecimentoService } from '../services/estabelecimentoService';

import { z } from 'zod';

const atendimentoSchema = z.object({
    deliveryAtivo: z.boolean().optional(),
    mesas: z.array(z.string().trim().min(1).max(40)).refine(
        mesas => new Set(mesas.map(m => m.toLowerCase())).size === mesas.length
    ).optional(),
});

const estabelecimentoService = new EstabelecimentoService();

interface AuthRequest extends Request {
    user?: { id: number };
}

export class EstabelecimentoController {

    async create(req: AuthRequest, res: Response): Promise<Response> {
        const { nome, endereco, cnpj, descricao, capaUrl } = req.body;

        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }
        const usuarioId = req.user.id;

        if (!nome) {
            return res.status(400).json({ message: 'O nome do estabelecimento é obrigatório.' });
        }

        if (cnpj && cnpj.length < 14) {
            return res.status(400).json({message:'CNPJ inválido.'})
        }

        try {
            const novoEstabelecimento = await estabelecimentoService.create({ nome, endereco, cnpj, descricao, capaUrl, usuarioId, ativo: true });
            return res.status(201).json(novoEstabelecimento);
        } catch (error) {
            return res.status(500).json({ message: 'Erro interno ao criar estabelecimento.' });
        }
    }

    async update(req: AuthRequest, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        const { nome, endereco, cnpj, descricao, capaUrl } = req.body;

        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }
        const atendimento = atendimentoSchema.safeParse(req.body);
        if (!atendimento.success) {
            return res.status(400).json({ message: 'Confira o delivery e use mesas distintas com 1 a 40 caracteres.' });
        }
        const usuarioDonoId = req.user.id;

        try {
            const estabelecimento = await estabelecimentoService.update(id, { nome, endereco, cnpj, descricao, capaUrl, ...atendimento.data }, usuarioDonoId);
            avisarCardapios(estabelecimento.id);
            return res.status(200).json(estabelecimento);
        } catch (error) {
            if (error instanceof Error) {
                if (error.message.includes('não encontrado')) return res.status(404).json({ message: error.message });
                if (error.message.includes('Permissão negada')) return res.status(403).json({ message: error.message });
            }
            return res.status(500).json({ message: 'Erro interno ao atualizar estabelecimento.' });
        }
    }

    async deactivate(req: AuthRequest, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);

        if (!req.user) {
            return res.status(401).json({ message: 'Acesso não autorizado.' });
        }
        const usuarioDonoId = req.user.id;

        try {
            const estabelecimento = await estabelecimentoService.deactivate(id, res.locals.user);
            avisarCardapios(estabelecimento.id);
            return res.status(200).json(estabelecimento);
        } catch (error) {
            if (error instanceof Error) {
                if (error.message.includes('não encontrado')) return res.status(404).json({ message: error.message });
                if (error.message.includes('Permissão negada')) return res.status(403).json({ message: error.message });
            }
            return res.status(500).json({ message: 'Erro interno ao desativar estabelecimento.' });
        }
    }

    async findById(req: Request, res: Response): Promise<Response> {
        const id = parseInt(req.params.id);
        try {
            const estabelecimento = await estabelecimentoService.findById(id, res.locals.user);
            if (!estabelecimento) {
                return res.status(404).json({ message: 'Estabelecimento não encontrado.' });
            }
            return res.status(200).json(estabelecimento);
        } catch (error) {
            return res.status(500).json({ message: 'Erro interno ao buscar estabelecimento.' });
        }
    }

    async findAll(req: Request, res: Response): Promise<Response> {
        try {
            const estabelecimentos = await estabelecimentoService.findAll(res.locals.user);
            return res.status(200).json(estabelecimentos);
        } catch (error) {
            return res.status(500).json({ message: 'Erro interno ao listar estabelecimentos.' });
        }
    }
}