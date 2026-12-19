// Com o Compose ativo, execute da raiz do projeto:
// docker compose exec -T app node < back-end/tests/atendimento.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require(process.cwd() + '/generated/prisma');

test('pedidos respeitam o atendimento atual e preservam a mesa no histórico', async t => {
  const db = new PrismaClient();
  const usuarios = [];
  t.after(async () => {
    const lojas = { usuarioId: { in: usuarios } };
    const pedidos = { estabelecimento: lojas };
    try {
      await db.$transaction([
        db.pedidoItem.deleteMany({ where: { pedido: pedidos } }),
        db.pedido.deleteMany({ where: pedidos }),
        db.produto.deleteMany({ where: pedidos }),
        db.estabelecimento.deleteMany({ where: lojas }),
        db.usuario.deleteMany({ where: { id: { in: usuarios } } }),
      ]);
    } finally {
      await db.$disconnect();
    }
  });
  async function usuario(role) {
    const { id } = await db.usuario.create({
      data: { role, nome: 'Teste', email: crypto.randomUUID() + '@example.invalid', senha: 'inativa' },
    });
    usuarios.push(id);
    return id;
  }
  const dono = await usuario('ROLE_RESTAURANTE');
  const cliente = await usuario('ROLE_CLIENTE');
  const loja = await db.estabelecimento.create({
    data: { usuarioId: dono, nome: 'Teste', produtos: { create: { nome: 'Suco', preco: 8 } } },
    include: { produtos: true },
  });
  assert.equal(loja.deliveryAtivo, true);
  async function api(id, method, path, body, status) {
    const token = jwt.sign({ usuarioId: id, role: 'teste' }, process.env.JWT_SECRET, { expiresIn: '1m' });
    const res = await fetch('http://localhost:3000/api/' + path, {
      method, body: JSON.stringify(body),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    });
    const texto = await res.text();
    assert.equal(res.status, status, texto);
    return JSON.parse(texto);
  }
  const configurar = (dados, status = 200) => api(dono, 'PUT', 'estabelecimentos/' + loja.id, dados, status);
  const pedir = (dados, status = 400) => api(cliente, 'POST', 'pedidos', {
    estabelecimentoId: loja.id, itens: [{ produtoId: loja.produtos[0].id, quantidade: 2 }], ...dados,
  }, status);
  const endereco = { cidade: 'Fortaleza', bairro: 'Centro', rua: 'Rua A', numero: '10' };
  await configurar({ mesas: ['A', ' a '] }, 400);
  await configurar({ mesas: [' '] }, 400);
  await configurar({ deliveryAtivo: false, mesas: [' A1 ', '02'] });
  await pedir({});
  await pedir({ endereco });
  await pedir({ mesa: '3' });
  await pedir({ mesa: 'A1', endereco });
  const local = await pedir({ mesa: 'A1' }, 201);
  assert.equal(local.endereco, null);
  assert.equal(local.total, 16);
  assert.equal(local.mesa, 'A1');
  await configurar({ mesas: ['02'] });
  await pedir({ mesa: 'A1' });
  await configurar({ deliveryAtivo: true });
  await pedir({ mesa: '02' });
  await pedir({});
  const entrega = await pedir({ endereco }, 201);
  assert.equal(entrega.mesa, null);
  assert.match(entrega.endereco, /Rua A/);
  await configurar({ deliveryAtivo: false });
  await pedir({});
  await pedir({ mesa: '02' }, 201);
  const historico = await api(dono, 'GET', 'pedidos/estabelecimento?id=' + loja.id, undefined, 200);
  assert.equal(historico.find(p => p.id === local.id).mesa, 'A1');
  assert.equal((await db.enderecoCliente.findUnique({ where: { usuarioId: cliente } })).rua, 'Rua A');
});
