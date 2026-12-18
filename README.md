# Cardápio Digital

## Como rodar o projeto

Você precisa do Docker com o Compose compatível com `include` e do OpenSSL. Na raiz do projeto, execute os comandos abaixo em um terminal Bash.

```bash
test -f back-end/.env || (umask 077 && echo "JWT_SECRET=$(openssl rand -hex 32)" > back-end/.env)
docker compose up -d --build
docker compose ps
```

Se `back-end/.env` já existir, confira se ele contém uma chave `JWT_SECRET`. O primeiro comando preserva o arquivo existente. O backend aguarda o PostgreSQL ficar pronto e aplica as migrações do Prisma automaticamente.

**Abra a [página inicial](http://localhost:5173/home)**. Use [Criar conta](http://localhost:5173/cadastro-usuario) para cadastrar um cliente ou [Começar agora](http://localhost:5173/cadastro-parceiro) para cadastrar o responsável e seu restaurante. Cada conta precisa de um e-mail próprio.

| Serviço | Endereço local |
| --- | --- |
| Frontend | [Página inicial](http://localhost:5173/home) e [login](http://localhost:5173/login) |
| Backend | [API](http://localhost:3000/) e [Swagger](http://localhost:3000/api-docs/) |
| PostgreSQL | `127.0.0.1:5432`, banco `cardapiodb` |

### Dados e contas de teste (opcional)

Um banco novo começa vazio. Para testar os três perfis, você pode carregar cinco restaurantes, quinze pratos com fotos e quatro pedidos. Aguarde a inicialização do backend antes de executar a carga.

**Atenção. O comando abaixo apaga os dados do banco conectado**, incluindo contas, endereços, restaurantes, produtos, pedidos e cardápios publicados. Use apenas em um banco de testes que possa ser substituído.

```bash
docker compose exec -T app node prisma/demo.cjs --recriar-demo
```

Guarde as senhas exibidas no terminal. Cada execução gera novas senhas e as mostra uma única vez. Reiniciar os contêineres preserva as contas. Para testar cliente e restaurante ao mesmo tempo, entre em perfis separados do navegador.

| Perfil | E-mail de teste | Permissões |
| --- | --- | --- |
| `ROLE_CLIENTE` | `cliente@example.com` | Buscar restaurantes e pratos, fazer pedidos e consultar o próprio histórico. |
| `ROLE_RESTAURANTE` | `restaurante@example.com` | Gerenciar as próprias lojas, produtos, cardápios, comandas e estatísticas. A conta de teste gerencia o Brasa do Mucuripe. |
| `ROLE_ADMIN` | `admin@example.com` | Consultar o catálogo e excluir restaurantes ou produtos de qualquer estabelecimento. |

O administrador não tem cadastro público. A exclusão de lojas ou produtos retira esses registros do catálogo e preserva o histórico de pedidos.

### Comandos úteis

| Ação | Comando |
| --- | --- |
| Acompanhar a inicialização | `docker compose logs -f app frontend` |
| Reconstruir após alterar o código | `docker compose up -d --build` |
| Parar os serviços e preservar o banco | `docker compose down` |

O PostgreSQL armazena os dados no volume `db_data`. As imagens enviadas ficam em `back-end/uploads`.

## Como testar as funcionalidades

### Busca, entrega e acompanhamento

1. Entre como cliente e digite parte do nome de um restaurante ou prato na busca. Os resultados incluem os dois tipos de correspondência e ignoram acentos e diferenças entre maiúsculas e minúsculas.
2. Selecione os itens de uma loja e abra o carrinho. Informe cidade, bairro, rua e número no cadastro, em **Minha conta > Meu endereço** ou ao finalizar o pedido.
3. Para trocar o destino, selecione **Usar outro endereço**. Quando a compra for confirmada, o novo endereço passa a ser o padrão. Se a compra falhar, o perfil permanece igual.
4. Acompanhe o pedido em **Meus pedidos**. Na conta do restaurante, abra **Comanda** para iniciar o preparo e concluir o pedido.

As duas telas atualizam as listas a cada dez segundos. A aba de concluídos mantém os itens, o valor e o endereço registrados na compra. Em **Estatísticas**, o restaurante consulta o faturamento e o ticket médio dos pedidos concluídos por loja.

### Cardápios personalizados

Entre como responsável, abra a loja e clique em **Criar cardápio**. A prévia usa os dados do restaurante e os produtos ativos. Escolha um modelo e clique em **Salvar cardápio**.

| Modelo | Apresentação |
| --- | --- |
| Clássico | Capa do restaurante e lista numerada de pratos |
| Bistrô | Fundo escuro e fotos dos pratos |
| Galeria | Cartões com fotos dos produtos |

Em [Meus cardápios](http://localhost:5173/meus-cardapios), você pode abrir a versão pública, baixar o QR Code em PNG, gerar um PDF A4 ou excluir a publicação.

- **Versão pública** — qualquer pessoa com o link pode ler o cardápio. Para fazer um pedido, o cliente precisa entrar na conta.
- **Atualização em tempo real** — deixe o cardápio aberto em outra aba e altere o preço de um prato. A página recebe a alteração automaticamente. Salvar o mesmo modelo para a mesma loja mantém o link e o QR Code.
- **PDF** — o WeasyPrint, incluído na imagem Docker, gera o arquivo com os dados atuais a cada download. Depois de alterar o catálogo, baixe outra cópia para imprimir.
- **Exclusão** — excluir a publicação invalida o link e o QR Code e mantém os produtos da loja. Se publicar novamente, imprima o novo código.

### QR Code nas mesas

Para abrir o modelo personalizado sem login, gere o código em **Meus cardápios**. O botão **QR Code** no perfil da loja leva à página do restaurante, que exige login ou cadastro.

O sistema gera o código localmente com o endereço aberto no navegador. No celular, `localhost` aponta para o próprio aparelho. Para testar em uma rede privada de confiança, conecte os dois dispositivos à mesma rede e substitua o IP abaixo pelo endereço local do computador.

```bash
CARDAPIU_IP=192.168.1.20 docker compose up -d --no-deps frontend
```

Abra `http://192.168.1.20:5173` com o IP escolhido, entre na conta do restaurante e gere o QR Code novamente. O celular precisa alcançar a porta 5173. Para voltar ao acesso restrito ao computador, execute `docker compose up -d --no-deps frontend` sem a variável.

## Desenvolvimento

O [frontend](front-end/) usa React, TypeScript, Vite e Material UI. O [backend](back-end/) usa Node.js, Express, TypeScript e Prisma com PostgreSQL.

### Imagens da página inicial

O link **Vantagens** rola suavemente até a seção de funcionalidades. Coloque as imagens em [front-end/src/assets/funcionalidades](front-end/src/assets/funcionalidades/README.md) com os nomes abaixo.

- `cardapio-digital.png`
- `gestao-em-tempo-real.png`
- `aumento-nas-vendas.png`

Também são aceitas as extensões `.jpg`, `.jpeg` e `.webp`. O tamanho recomendado é 1200 × 750 pixels. Na ausência de uma imagem, a página exibe a ilustração padrão. Consulte também as [fontes das fotos de demonstração](back-end/demo/fontes.txt).

### Rotas principais da API

Envie `email` e `senha` em JSON para `POST /api/auth/login`. Nas rotas protegidas, use o token retornado no cabeçalho `Authorization: Bearer <token>`. Consulte o [Swagger local](http://localhost:3000/api-docs/) para explorar a API.

| Operação | Método e rota |
| --- | --- |
| Cadastrar cliente ou restaurante | `POST /api/usuarios` ou `POST /api/usuarios/restaurante` |
| Consultar perfil e atualizar endereço | `GET /api/usuarios/profile` e `PUT /api/usuarios/profile/endereco` |
| Listar lojas e consultar uma loja | `GET /api/estabelecimentos` e `GET /api/estabelecimentos/:id` |
| Listar produtos da loja e buscar por nome | `GET /api/produtos?estabelecimentoId=1` e `GET /api/produtos/busca?q=peixe` |
| Criar ou listar pedidos do cliente | `POST /api/pedidos` e `GET /api/pedidos` |
| Cancelar pedido pendente do cliente | `PATCH /api/pedidos/:id/cancelar` |
| Consultar comandas e atualizar o status | `GET /api/pedidos/estabelecimento?id=1` e `PATCH /api/pedidos/:id/status` |
| Gerar prévia e salvar cardápio | `POST /api/cardapios/previa` e `POST /api/cardapios` |
| Listar publicações e baixar PDF | `GET /api/cardapios` e `GET /api/cardapios/:codigo/pdf` |
| Excluir publicação | `DELETE /api/cardapios/:codigo` |

Para criar um pedido, substitua os identificadores do exemplo pelos da loja e de um produto ativo dela.

```json
{
  "estabelecimentoId": 1,
  "itens": [{ "produtoId": 1, "quantidade": 2 }],
  "endereco": {
    "cidade": "Fortaleza",
    "bairro": "Meireles",
    "rua": "Rua de Teste",
    "numero": "100"
  }
}
```

O pedido pode omitir `endereco` se o cliente já tiver um endereço salvo. Para atualizar o perfil diretamente, envie apenas os quatro campos internos em `PUT /api/usuarios/profile/endereco`.

Para gerar a prévia ou salvar o cardápio, envie `estabelecimentoId` e `modelo`. Os valores aceitos para o modelo são `CLASSICO`, `BISTRO` e `GALERIA`.

### Proxy e atualização em tempo real

Em produção, encaminhe `/api/`, `/uploads/`, `/demo/` e `/cardapio/` ao backend. Sirva `index.html` nas rotas do React. Desative o cache do cardápio público e o buffer de resposta em `/cardapio/:codigo/eventos` para permitir a entrega imediata dos eventos via Server-Sent Events (SSE).

A configuração atual usa uma réplica da API. Para operar com várias réplicas, compartilhe os eventos de atualização entre os processos.
