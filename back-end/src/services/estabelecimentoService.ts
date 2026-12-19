import { escopo, type Principal } from '../middleware/authMiddleware';
import prisma from '../db/prisma';
import { Estabelecimento } from '../../generated/prisma';

interface EstabelecimentoCreateData {
    nome: string;
    descricao?: string;
    cnpj?: string;
    capaUrl?: string;
    endereco?: string;
    usuarioId: number;
    ativo: boolean;
}

type EstabelecimentoUpdateData = Partial<Pick<Estabelecimento, 'nome' | 'endereco' | 'cnpj' | 'descricao' | 'capaUrl' | 'deliveryAtivo' | 'mesas'>>;

export class EstabelecimentoService {
    async create(data: EstabelecimentoCreateData): Promise<Estabelecimento> {
        return prisma.estabelecimento.create({
            data,
        });
    }

    async update(id: number, data: EstabelecimentoUpdateData, usuarioDonoId: number): Promise<Estabelecimento> {
        const estabelecimento = await prisma.estabelecimento.findUnique({
            where: { id, ativo: true },
        });

        if (!estabelecimento) {
            throw new Error('Estabelecimento não encontrado.');
        }

        if (estabelecimento.usuarioId !== usuarioDonoId) {
            throw new Error('Permissão negada. Você não é o dono deste estabelecimento.');
        }

        return prisma.estabelecimento.update({
            where: { id, ativo: true },
            data,
        });
    }

    //Em vez de deletar, apenas desativa o estabelecimento
    async deactivate(id: number, user: Principal): Promise<Estabelecimento> {
        const estabelecimento = await prisma.estabelecimento.findUnique({
            where: { id, ativo: true },
        });

        if (!estabelecimento) {
            throw new Error('Estabelecimento não encontrado.');
        }

        if (user.role !== 'ROLE_ADMIN' && estabelecimento.usuarioId !== user.id) {
            throw new Error('Permissão negada. Apenas o dono pode desativar este estabelecimento.');
        }

        return prisma.estabelecimento.update({
            where: { id, ativo: true },
            data: { ativo: false },
        });
    }
    async findById(id: number, user: Principal): Promise<Estabelecimento | null> {
        return prisma.estabelecimento.findUnique({
            where: { id, ativo: true, ...escopo(user) },
            include: { produtos: { where: { ativo: true } } },
        });
    }

    async findAll(user: Principal): Promise<Estabelecimento[]> {
        return prisma.estabelecimento.findMany({
            where: { ativo: true, ...escopo(user) }
        });
    }
}