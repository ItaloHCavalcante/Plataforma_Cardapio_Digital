const { PrismaClient } = require('../generated/prisma');
const bcrypt = require('bcryptjs');
const { randomBytes } = require('node:crypto');
const db = new PrismaClient();
const foto = id => '/demo/' + id + '.jpg';

const catalogo = [
  ['Brasa do Mucuripe', 'Mucuripe', 'Carnes na brasa e acompanhamentos da casa.', 16, [
    ['Picanha na brasa', 'Grelhada com alecrim e batatas douradas.', 49.9, 'brasa'],
    ['Costela com fritas', 'Costela assada lentamente, batata frita e molho da casa.', 58, 14],
    ['Bisteca grelhada', 'Com batatas em cubos e legumes verdes.', 37.5, 15],
  ]],
  ['Forno da Vila', 'Aldeota', 'Pizzas artesanais de massa fina e bordas douradas.', 3, [
    ['Margherita', 'Muçarela, molho de tomate e manjericão fresco.', 42, 2],
    ['Pizza de rúcula', 'Folhas de rúcula, tomate e queijo derretido.', 48, 1],
    ['Pizza mediterrânea', 'Azeitonas, pimentões e tomate sobre massa crocante.', 45, 4],
  ]],
  ['Beco Burger', 'Benfica', 'Hambúrgueres artesanais e porções para compartilhar.', 6, [
    ['Cheeseburger clássico', 'Carne, queijo, tomate e alface no pão de gergelim.', 24.9, 5],
    ['Duplo bacon', 'Dois hambúrgueres, queijo e tiras de bacon.', 34.9, 7],
    ['Fritas da casa', 'Batatas fritas com ervas e queijo ralado.', 16, 8],
  ]],
  ['Nori Sushi', 'Meireles', 'Combinados de sushi e lámen japonês.', 10, [
    ['Uramaki de salmão', 'Arroz por fora, salmão e recheio cremoso.', 31, 9],
    ['Lámen com ovo', 'Macarrão em caldo quente com ovo, cebolinha e alga.', 39.9, 11],
    ['Combinado Nori', 'Seleção de sushis e enrolados variados.', 69, 10],
  ]],
  ['Horta da Praia', 'Praia de Iracema', 'Saladas e bowls coloridos com vegetais frescos.', 20, [
    ['Bowl da horta', 'Mix de vegetais com folhas e grãos.', 28, 17],
    ['Salada cítrica', 'Folhas, cenoura e cebola roxa com molho de laranja.', 23, 19],
    ['Bowl de abacate', 'Abacate, grão-de-bico, tomate e folhas frescas.', 27.5, 20],
  ]],
];

async function seed() {
  if (process.argv[2] !== '--recriar-demo') throw new Error('Use --recriar-demo para substituir os dados locais.');
  const contas = [
    ['cliente', 'Ana Costa', 'ROLE_CLIENTE'],
    ['restaurante', 'Brasa do Mucuripe', 'ROLE_RESTAURANTE'],
    ['admin', 'Admin Cardapiu', 'ROLE_ADMIN'],
    ...catalogo.slice(1).map(([nome], i) => ['loja' + i, nome, 'ROLE_RESTAURANTE']),
  ];
  const senhas = contas.map(() => randomBytes(12).toString('base64url'));
  const usuarios = await Promise.all(contas.map(async ([login, nome, role], i) => ({
    nome, email: login + '@example.com', role, senha: await bcrypt.hash(senhas[i], 10),
  })));
  await db.$transaction(async tx => {
    // Mantém as sequências para não reutilizar IDs de sessões e carrinhos antigos.
    for (const tabela of [tx.pedidoItem, tx.pedido, tx.produto, tx.estabelecimento, tx.usuario]) {
      await tabela.deleteMany();
    }
    const perfis = [];
    for (const data of usuarios) perfis.push(await tx.usuario.create({ data }));
    await tx.enderecoCliente.create({ data: {
      usuarioId: perfis[0].id, cidade: 'Fortaleza', bairro: 'Meireles', rua: 'Rua de Teste', numero: '100',
    } });
    for (const [i, [nome, bairro, descricao, capa, itens]] of catalogo.entries()) {
      const loja = await tx.estabelecimento.create({
        data: {
          nome, descricao, endereco: bairro + ', Fortaleza - CE', capaUrl: foto(capa),
          usuarioId: perfis[i === 0 ? 1 : i + 2].id,
          produtos: { create: itens.map(([nome, descricao, preco, img]) => ({ nome, descricao, preco, imagemUrl: foto(img) })) },
        }, include: { produtos: { orderBy: { id: 'asc' } } },
      });
      if (i !== 0) continue;
      for (const [j, status] of ['CONCLUIDO', 'CONCLUIDO', 'EM_PREPARO', 'PENDENTE'].entries()) {
        const produto = loja.produtos[j % loja.produtos.length];
        const quantidade = j % 2 + 1;
        await tx.pedido.create({ data: {
          usuarioId: perfis[0].id, estabelecimentoId: loja.id, status,
          endereco: 'Rua de Teste, ' + (100 + j), total: produto.preco * quantidade,
          itens: { create: { produtoId: produto.id, quantidade, precoUnitario: produto.preco } },
        } });
      }
    }
  });
  usuarios.slice(0, 3).forEach((u, i) => console.log(u.email, senhas[i]));
}
seed().catch(err => { console.error(err); process.exitCode = 1; }).finally(() => db.$disconnect());
