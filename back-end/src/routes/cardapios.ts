import { Router } from 'express';
import { ModeloCardapio } from '../../generated/prisma';
import { z } from 'zod';
import prisma from '../db/prisma';
import { authMiddleware, permitir } from '../middleware/authMiddleware';
import { acompanhar, avisarCardapios } from '../cardapios/eventos';
import { renderizar, gerarPdf } from '../cardapios/modelo';

const dadosLoja = {
  id: true, nome: true, descricao: true, endereco: true, capaUrl: true,
  produtos: {
    where: { ativo: true },
    orderBy: { id: 'asc' },
    select: { nome: true, descricao: true, preco: true, imagemUrl: true },
  },
} as const;

const escolha = z.object({
  estabelecimentoId: z.number().int().positive().max(2147483647),
  modelo: z.enum(ModeloCardapio),
}).strict();

export const cardapios = Router();
cardapios.use(authMiddleware, permitir('ROLE_RESTAURANTE'));
cardapios.param('codigo', (req, res, next, codigo) => {
  if (!z.uuid().safeParse(codigo).success) return res.sendStatus(404);
  next();
});

cardapios.get('/', async (_req, res) => {
  const lista = await prisma.cardapio.findMany({
    where: { estabelecimento: { usuarioId: res.locals.user.id, ativo: true } },
    include: { estabelecimento: { select: { nome: true, capaUrl: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(lista);
});

cardapios.post('/previa', async (req, res) => {
  const input = escolha.safeParse(req.body);
  if (!input.success) return res.sendStatus(400);
  const loja = await prisma.estabelecimento.findUnique({
    where: { id: input.data.estabelecimentoId, usuarioId: res.locals.user.id, ativo: true },
    select: dadosLoja,
  });
  if (!loja) return res.sendStatus(404);
  res.json({ html: renderizar(loja, input.data.modelo, 'previa') });
});

cardapios.post('/', async (req, res) => {
  const input = escolha.safeParse(req.body);
  if (!input.success) return res.sendStatus(400);
  const loja = await prisma.estabelecimento.findUnique({
    where: { id: input.data.estabelecimentoId, usuarioId: res.locals.user.id, ativo: true },
    select: { id: true },
  });
  if (!loja) return res.sendStatus(404);
  // Salvar o mesmo modelo novamente preserva o QR já impresso.
  const salvo = await prisma.cardapio.upsert({
    where: { estabelecimentoId_modelo: input.data },
    update: {},
    create: input.data,
  });
  res.json(salvo);
});

cardapios.get('/:codigo/pdf', async (req, res) => {
  const menu = await prisma.cardapio.findUnique({
    where: { codigo: req.params.codigo, estabelecimento: { usuarioId: res.locals.user.id, ativo: true } },
    select: { modelo: true, estabelecimento: { select: dadosLoja } },
  });
  if (!menu) return res.sendStatus(404);
  const arquivo = await gerarPdf(menu.estabelecimento, menu.modelo);
  res.set('Cache-Control', 'no-store').attachment('cardapio-' + menu.modelo.toLowerCase() + '.pdf').send(arquivo);
});

cardapios.delete('/:codigo', async (req, res) => {
  const menu = await prisma.cardapio.findUnique({
    where: { codigo: req.params.codigo, estabelecimento: { usuarioId: res.locals.user.id } },
    select: { estabelecimentoId: true },
  });
  if (!menu) return res.sendStatus(404);
  await prisma.cardapio.deleteMany({ where: { codigo: req.params.codigo, estabelecimentoId: menu.estabelecimentoId } });
  avisarCardapios(menu.estabelecimentoId);
  res.sendStatus(204);
});

// Rotas sem login, restritas ao conteúdo publicado de lojas ativas.
export const publicados = Router();
publicados.param('codigo', (_req, res, next, codigo) => {
  if (!z.uuid().safeParse(codigo).success) return res.sendStatus(404);
  next();
});

publicados.get('/:codigo/eventos', async (req, res) => {
  const menu = await prisma.cardapio.findUnique({
    where: { codigo: req.params.codigo, estabelecimento: { ativo: true } },
    select: { estabelecimentoId: true },
  });
  if (!menu) return res.sendStatus(204);
  acompanhar(menu.estabelecimentoId, res);
});

publicados.get('/:codigo', async (req, res) => {
  const menu = await prisma.cardapio.findUnique({
    where: { codigo: req.params.codigo, estabelecimento: { ativo: true } },
    select: { modelo: true, estabelecimento: { select: dadosLoja } },
  });
  res.set('Cache-Control', 'no-store');
  if (!menu) return res.status(404).send('Este cardápio não está mais disponível.');
  res.send(renderizar(menu.estabelecimento, menu.modelo, 'publico'));
});
