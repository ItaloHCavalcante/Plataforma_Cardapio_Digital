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

## Delivery e pedidos na mesa

Cada restaurante escolhe um modo de atendimento no próprio perfil. O delivery começa ativo, inclusive para os restaurantes já cadastrados.

| O que o cliente vê | Delivery ativo | Delivery desativado |
| --- | --- | --- |
| Lista de restaurantes | Restaurante disponível | Restaurante oculto |
| Pesquisa por nome ou prato | Resultados clicáveis | Restaurante e pratos em cinza, sem link |
| Finalização | Endereço de entrega | Mesa escolhida, sem taxa de entrega |

### Configurar as mesas

1. Entre como responsável e abra o restaurante em **Meus restaurantes**.
2. Em **Atendimento**, desligue o delivery.
3. Clique em **+ Adicionar mesa** para cada mesa e digite um identificador, como `01`, `A2` ou `Varanda`. Para renomear, edite o campo. Para remover, clique no **×** ao lado dele.
4. Clique em **Salvar atendimento**. Se a lista ficar vazia, os clientes ainda poderão consultar o cardápio, mas não poderão fazer pedidos.
5. No perfil, use **QR Code → Baixar PNG** e imprima o mesmo código para todas as mesas. Consulte [como testar o QR Code no celular](#qr-code-do-restaurante).

Para voltar a receber entregas, ligue o delivery e clique em **Salvar atendimento**. As mesas salvas ficam disponíveis para a próxima vez que você desativar o delivery.

### Fazer um pedido na mesa

O cliente lê o QR Code do perfil e, se necessário, entra ou cria uma conta. O site abre o restaurante automaticamente. Em **Pedido na mesa**, o cliente escolhe a mesa para liberar os botões de adicionar pratos. No carrinho, pode conferir ou trocar a mesa antes de clicar em **Confirmar pedido**. O endereço salvo no perfil permanece inalterado.

Se o restaurante mudar o modo de atendimento ou remover a mesa enquanto o carrinho estiver aberto, recarregue a página e confira o destino antes de confirmar novamente.

### Fazer um pedido por delivery

Um banco novo começa vazio. Para testar os três perfis, você pode carregar cinco restaurantes, quinze pratos com fotos e quatro pedidos. Aguarde a inicialização do backend antes de executar a carga.

### Acompanhamento e histórico

Em **Meus pedidos**, o cliente acompanha pedidos pendentes e em preparo. Em **Comanda**, o restaurante pode iniciar o preparo ou concluir um pedido. Os dois perfis têm uma aba de concluídos com os itens, o valor e o destino registrado na compra. O histórico preserva o endereço ou a identificação da mesa, mesmo que o restaurante renomeie ou remova a mesa depois. As listas são atualizadas a cada dez segundos.

### Endereço de entrega na API

A API recebe o objeto abaixo em `PUT /api/usuarios/profile/endereco` e o devolve no campo `endereco` de `GET /api/usuarios/profile`. Use o token do cliente.

```json
{ "cidade": "Fortaleza", "bairro": "Meireles", "rua": "Rua de Teste", "numero": "100" }
```

No cadastro e em pedidos de delivery (`POST /api/pedidos`), envie esse objeto no campo opcional `endereco`. Se o pedido omitir o campo, a API consulta o endereço do cliente autenticado. Sem endereço cadastrado, informe os quatro campos no pedido. O histórico mantém o destino registrado na compra.

### Testar os dois modos pela API

Com os serviços do Docker Compose em execução, rode o teste de integração na raiz do projeto. Ele cria dados temporários no banco local e os remove ao final.

```bash
docker compose exec -T app node < back-end/tests/atendimento.cjs
```

## Cardápios personalizados

Entre como responsável, abra o restaurante e escolha **Criar cardápio**. Confira a prévia de Clássico, Bistrô ou Galeria e clique em **Salvar cardápio**. Todos os pratos ativos da loja entram automaticamente. O modelo Clássico usa a capa e uma lista numerada. Os demais mostram também as fotos dos pratos.

Em **Minha conta → Meus cardápios**, cada modelo salvo oferece as seguintes ações.

- **Abrir cardápio** mostra a versão pública. O cliente pode ler sem entrar. A opção **Fazer pedido** segue para o fluxo autenticado.
- **QR Code** baixa o PNG para imprimir. Salvar o mesmo modelo para a mesma loja mantém o link.
- **Baixar PDF** gera uma cópia A4 atualizada usando o WeasyPrint incluído na imagem Docker. Um arquivo já baixado permanece inalterado.
- **Excluir** invalida o link e seu QR Code, preservando os produtos da loja. Ao publicar novamente após excluir, imprima o novo código.

Para usar nas mesas, abra o sistema pelo endereço acessível aos celulares antes de gerar o código. Em produção, encaminhe também `/cardapio/` ao backend, sem cache e sem buffer de resposta para as conexões de eventos em `/cardapio/:codigo/eventos`. A atualização ao vivo usa eventos do processo da API e atende a instalação atual com uma réplica. Se distribuir a API em várias réplicas, compartilhe os avisos entre elas.

## QR Code do restaurante

Na conta de restaurante, abra a própria loja e clique em **QR Code → Baixar PNG**. O código abre diretamente o perfil em `/restaurante/:id` após login ou cadastro. Já o QR Code de **Meus cardápios** abre a versão pública, onde o cliente precisa selecionar **Fazer pedido** para acessar o perfil. A geração é local e utiliza o endereço aberto no navegador.

Por padrão, `localhost` funciona apenas no computador. Para testar com outro aparelho em uma rede privada de confiança, substitua o exemplo abaixo pelo IP local do computador. O comando altera o endereço de escuta do frontend enquanto o ambiente de teste estiver ativo.

```bash
CARDAPIU_IP=192.168.1.20 docker compose up -d --no-deps frontend
```

Abra `http://192.168.1.20:5173` com o IP escolhido e gere o código novamente. O celular precisa alcançar essa máquina na porta 5173. Para voltar ao acesso local, execute `docker compose up -d --no-deps frontend` sem a variável. Em produção, encaminhe `/api/`, `/uploads/` e `/demo/` ao backend e as rotas do React ao arquivo `index.html`.

## Perfis de teste

“Criar conta” cadastra clientes. “Começar agora” abre o cadastro do responsável e do restaurante. A conta de restaurante é independente e precisa de um e-mail próprio. Entre em `/login` e use o menu da conta para sair antes de alternar entre perfis. Use perfis de navegador separados para testar simultaneamente.

| Perfil | Conta local | Acesso |
| --- | --- | --- |
| ROLE_CLIENTE | cliente@example.com | Buscar restaurantes e pratos, montar carrinho, pedir e acompanhar os próprios pedidos |
| ROLE_RESTAURANTE | restaurante@example.com | Gerenciar apenas os próprios restaurantes, itens, pedidos e estatísticas. A carga inicial associa o Brasa do Mucuripe a esta conta |
| ROLE_ADMIN | admin@example.com | Consultar o catálogo e excluir qualquer restaurante ou prato com confirmação |

As exclusões removem os itens do catálogo e preservam os registros de pedidos anteriores.
As rotas de catálogo, pedidos, perfil e upload exigem um token de acesso. As imagens de demonstração ficam em `back-end/demo`, com as fontes em `fontes.txt`.

### Recriar o ambiente de demonstração

**Atenção** — o comando a seguir substitui usuários, lojas, pratos e pedidos do banco conectado. Execute apenas no ambiente local de teste. A operação gera novas senhas e as imprime uma vez. Não ocorre automaticamente ao reiniciar o Docker.

```bash
docker compose exec -T app node prisma/demo.cjs --recriar-demo
```

## Documentação da API do Cardápio Digital

As rotas protegidas (marcadas com 🔐) exigem um token de autenticação no cabeçalho da requisição:

`Authorization: Bearer <seu_token_jwt>`

---

### 1. Autenticação

#### `POST /api/auth/login`

Autentica um usuário existente e retorna um token JWT para ser usado nas rotas protegidas.

**Request Body:**
```json
{
  "email": "seu-email@exemplo.com",
  "senha": "sua-senha"
}
```
Responses:

* 200 OK: Login bem-sucedido. Retorna o token.
  ```json
  {
   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
* 401 Unauthorized: Credenciais inválidas (usuário não encontrado ou senha incorreta).

### 2. Usuários

#### POST /api/usuarios

Cria um novo usuário no sistema. A validação dos dados é feita com Zod.

**Request Body:**

```json
{
  "nome": "João da Silva",
  "email": "joao.silva@exemplo.com",
  "senha": "senhaSegura123"
}
```

Responses:

* 201 Created: Usuário criado com sucesso. Retorna o objeto do usuário (sem a senha).
* 400 Bad Request: Erro de validação (ex: email inválido, senha curta) ou email já cadastrado.
```
🔐 GET /api/usuarios/profile
```
Retorna as informações do perfil do usuário atualmente autenticado.

Authorization:

* Type: Bearer Token

Responses:

* 200 OK: Retorna o objeto do perfil do usuário.
* 401 Unauthorized: Token não fornecido ou inválido.
* 404 Not Found: Usuário associado ao token não encontrado no banco de dados.

### 3. Estabelecimentos
```
GET /api/estabelecimentos
```

Lista os estabelecimentos ativos (`ativo: true`) acessíveis ao perfil autenticado. A resposta inclui `deliveryAtivo` e `mesas`. O frontend usa `deliveryAtivo` para filtrar a lista de clientes e desabilitar resultados na pesquisa. Desligar o delivery mantém o estabelecimento ativo e acessível pelo link direto.

Responses:

* 200 OK: Retorna um array de estabelecimentos.

```
GET /api/estabelecimentos/:id
```
Busca um estabelecimento específico pelo seu ID, incluindo a lista de produtos associados.

Responses:

* 200 OK: Retorna o objeto do estabelecimento com seus produtos.
* 404 Not Found: Estabelecimento não encontrado.
```
🔐 POST /api/estabelecimentos
```
Cria um novo estabelecimento para o usuário autenticado.

Authorization:

* Type: Bearer Token

**Request Body:**
```json
{
  "nome": "Restaurante do Miguel",
  "endereco": "Rua Principal, 123"
}
```

Responses:

* 201 Created: Estabelecimento criado com sucesso.
* 400 Bad Request: Nome do estabelecimento não fornecido.
* 401 Unauthorized: Token não fornecido ou inválido.

```
🔐 PUT /api/estabelecimentos/:id
```
Atualiza um estabelecimento. Apenas o dono pode realizar esta ação.

Authorization:

* Type: Bearer Token

**Request Body:**
```json
{
  "nome": "Novo Nome do Restaurante",
  "endereco": "Novo Endereço, 456"
}
```

Para receber pedidos nas mesas, envie os campos de atendimento na mesma rota.

```json
{
  "deliveryAtivo": false,
  "mesas": ["01", "A2", "Varanda"]
}
```

O campo `mesas` substitui a lista inteira. Cada identificador deve ter de 1 a 40 caracteres após a remoção dos espaços nas extremidades. A validação considera `A2` e `a2` duplicados. Para reativar o delivery e preservar as mesas, envie apenas `{"deliveryAtivo": true}`.

Responses:

* 200 OK: Estabelecimento atualizado.
* 400 Bad Request: Configuração de delivery inválida ou mesa vazia, repetida ou longa demais.
* 403 Forbidden: Usuário não é o dono do estabelecimento.
* 404 Not Found: Estabelecimento não encontrado.
```
🔐 DELETE /api/estabelecimentos/:id
```

Desativa o estabelecimento inteiro (`ativo: false`). O proprietário ou um administrador pode realizar esta ação. Para suspender apenas as entregas, use `PUT` com `deliveryAtivo: false`.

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

### 5. Pedidos
```
🔐 POST /api/pedidos
```
Cria um pedido para o cliente autenticado. A API verifica o modo de atendimento no momento da criação.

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

**Delivery com endereço salvo**

Para informar outro endereço, inclua o objeto `endereco` descrito em [Endereço de entrega na API](#endereço-de-entrega-na-api). Omita `mesa`.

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

**Pedido na mesa**

Com o delivery desativado, envie `mesa` exatamente como consta na lista do restaurante e omita `endereco`. Use uma string para preservar zeros à esquerda.

```json
{
  "estabelecimentoId": 1,
  "mesa": "01",
  "itens": [
    { "produtoId": 1, "quantidade": 2 }
  ]
}
```

Responses:

* 201 Created: Pedido criado. A resposta inclui `mesa` e `endereco`. O campo que não se aplica ao pedido recebe `null`.
* 400 Bad Request: Restaurante indisponível, itens inválidos, endereço ausente no delivery, mesa inválida ou destino incompatível com o modo de atendimento.
* 404 Not Found: Produto indisponível ou pertencente a outro restaurante.

```
🔐 GET /api/pedidos
```
Lista todos os pedidos feitos pelo usuário autenticado.

Authorization:

* Type: Bearer Token

Responses:

* 200 OK: Retorna um array com os pedidos do usuário.

```
🔐 PATCH /api/pedidos/:id/cancelar
```

O pedido pode omitir `endereco` se o cliente já tiver um endereço salvo. Para atualizar o perfil diretamente, envie apenas os quatro campos internos em `PUT /api/usuarios/profile/endereco`.

Para gerar a prévia ou salvar o cardápio, envie `estabelecimentoId` e `modelo`. Os valores aceitos para o modelo são `CLASSICO`, `BISTRO` e `GALERIA`.

### Proxy e atualização em tempo real

Em produção, encaminhe `/api/`, `/uploads/`, `/demo/` e `/cardapio/` ao backend. Sirva `index.html` nas rotas do React. Desative o cache do cardápio público e o buffer de resposta em `/cardapio/:codigo/eventos` para permitir a entrega imediata dos eventos via Server-Sent Events (SSE).

A configuração atual usa uma réplica da API. Para operar com várias réplicas, compartilhe os eventos de atualização entre os processos.
