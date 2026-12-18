import { escopo, type Principal } from '../middleware/authMiddleware';
import prisma from '../db/prisma';
import { Produto } from '../../generated/prisma';

type ProdutoCreateData = Omit<Produto, 'ativo' | 'id' | 'createdAt' | 'updatedAt'>;

export class ProdutoService {

    async createProduto(dadosProduto: ProdutoCreateData, usuarioDonoId: number): Promise<Produto> {
        const estabelecimento = await prisma.estabelecimento.findUnique({
            where: { id: dadosProduto.estabelecimentoId, ativo: true },
        });

        if (!estabelecimento) {
            throw new Error('Estabelecimento não encontrado.');
        }

        if (estabelecimento.usuarioId !== usuarioDonoId) {
            throw new Error('Permissão negada. Você não é o dono deste estabelecimento.');
        }
        
        return prisma.produto.create({
            data: dadosProduto,
        });
    }

    async updateProduto(produtoId: number, dadosProduto: Partial<Produto>, usuarioDonoId: number): Promise<Produto> {
        const produto = await prisma.produto.findUnique({
            where: { id: produtoId, ativo: true, estabelecimento: { ativo: true } },
            select: { estabelecimento: { select: { usuarioId: true } } }
        });

        if (!produto) {
            throw new Error('Produto não encontrado.'); 
        }
        
        if (produto.estabelecimento.usuarioId !== usuarioDonoId) {
            throw new Error('Permissão negada. Apenas o dono pode editar este produto.'); 
        }

        const produtoAtualizado = await prisma.produto.update({
            where: { id: produtoId, ativo: true, estabelecimento: { ativo: true } },
            data: dadosProduto,
        });

        return produtoAtualizado;
    }

    async findProdutoById(produtoId: number, user: Principal): Promise<Produto | null> {
        return prisma.produto.findUnique({
            where: { id: produtoId, ativo: true, estabelecimento: { ativo: true, ...escopo(user) } },
            include: {
                estabelecimento: {
                    select: { nome: true }
                }
            }
        });
    }

    async deleteProduto(produtoId: number, user: Principal): Promise<Produto> {
        const produto = await prisma.produto.findUnique({
            where: { id: produtoId, ativo: true, estabelecimento: { ativo: true } },
            select: { estabelecimento: { select: { usuarioId: true } } }
        });

        if (!produto) {
            throw new Error('Produto não encontrado.');
        }

        if (user.role !== 'ROLE_ADMIN' && produto.estabelecimento.usuarioId !== user.id) {
            throw new Error('Permissão negada. Apenas o dono pode deletar este produto.');
        }

        return prisma.produto.update({
            data: { ativo: false }, where: { id: produtoId } });
    }

    async buscarPorNome(termo: string, user: Principal) {
        // strpos trata % e _ como caracteres literais. Remove acentos sem exigir extensões.
        return prisma.$queryRaw<Produto[]>`
            SELECT p.*
            FROM produtos p
            JOIN estabelecimentos e ON e.id = p."estabelecimentoId"
            WHERE e.ativo AND p.ativo
              AND (${user.role !== 'ROLE_RESTAURANTE'} OR e."usuarioId" = ${user.id})
              AND strpos(
                regexp_replace(normalize(lower(p.nome), NFD), '[̀-ͯ]', '', 'g'),
                ${termo.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')}
            ) > 0
            ORDER BY p.nome, p.id
        `;
    }

    async findProdutosByEstabelecimento(estabelecimentoId: number, user: Principal) {
        return prisma.produto.findMany({
            where: { estabelecimentoId, ativo: true, estabelecimento: { ativo: true, ...escopo(user) } },
        });
    }
}