# Cardápio Digital

## Teste local com Docker Compose

Na raiz do projeto, gere uma chave de autenticação no primeiro uso e inicie os serviços.

```bash
test -f back-end/.env || (umask 077 && echo "JWT_SECRET=$(openssl rand -hex 32)" > back-end/.env)
docker compose up -d --build
```

Se já existir um arquivo `back-end/.env`, confira se ele contém `JWT_SECRET`.
O backend aplica as migrações do Prisma quando o PostgreSQL está pronto.

- [Frontend React](http://localhost:5173/home)
- [Cadastro de usuário](http://localhost:5173/cadastro-usuario)
- [API](http://localhost:3000/)
- [Swagger](http://localhost:3000/api-docs/)

O PostgreSQL usa a porta local 5432. Os dados ficam no volume do Compose e os arquivos enviados ficam em `back-end/uploads`.
Use `docker compose logs -f` para acompanhar a inicialização e `docker compose down` para parar os serviços preservando o banco.
Depois de editar o código, execute `docker compose up -d --build` novamente.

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

O cliente pode informar o endereço ao criar a conta ou entrar em **Minha conta → Meu endereço**. Na finalização, selecione o endereço salvo ou preencha **Usar outro endereço**. Ao confirmar a compra, o endereço informado passa a ser o padrão do cliente. Se a compra falhar, o perfil permanece igual.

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

Authorization:

* Type: Bearer Token

Responses:

* 200 OK: Estabelecimento desativado.
* 403 Forbidden: Usuário não é o dono do estabelecimento.
* 404 Not Found: Estabelecimento não encontrado.

### 4. Produtos
```
GET /api/produtos
```
Lista os produtos de um estabelecimento específico usando um query parameter.

Query Parameters:

* estabelecimentoId (obrigatório): O ID do estabelecimento.

    * Exemplo: /api/produtos?estabelecimentoId=1

Responses:

* 200 OK: Retorna um array de produtos.
* 400 Bad Request: estabelecimentoId não fornecido.
```
GET /api/produtos/:id
```
Busca um produto específico pelo seu ID.

Responses:

* 200 OK: Detalhes do produto.
* 404 Not Found: Produto não encontrado.

```
🔐 POST /api/produtos
```

Cria um novo produto. Apenas o dono do estabelecimento pode realizar esta ação.

Authorization:

* Type: Bearer Token

**Request Body:**
```json
{
  "nome": "X-Burger Especial",
  "descricao": "Pão, hambúrguer, queijo e salada",
  "preco": 15.50,
  "estabelecimentoId": 1
}
```
Responses:

* 201 Created: Produto criado com sucesso.
* 403 Forbidden: Usuário não é o dono do estabelecimento.
* 404 Not Found: Estabelecimento não encontrado.
```
🔐 PUT /api/produtos/:id
```
Atualiza um produto. Apenas o dono do estabelecimento pode realizar esta ação.

Authorization:

* Type: Bearer Token

**Request Body:**
```json
{
  "nome": "Super X-Burger",
  "preco": 18.00
}
```

Responses:

* 200 OK: Produto atualizado.
* 403 Forbidden: Usuário não é o dono.
* 404 Not Found: Produto não encontrado.
```
🔐 DELETE /api/produtos/:id
```

Deleta um produto. Apenas o dono do estabelecimento pode realizar esta ação.

Authorization:

* Type: Bearer Token

Responses:

* 204 No Content: Produto deletado com sucesso.
* 403 Forbidden: Usuário não é o dono.
* 404 Not Found: Produto não encontrado.

### 5. Pedidos
```
🔐 POST /api/pedidos
```
Cria um pedido para o cliente autenticado. A API verifica o modo de atendimento no momento da criação.

Authorization:

* Type: Bearer Token

**Delivery com endereço salvo**

Para informar outro endereço, inclua o objeto `endereco` descrito em [Endereço de entrega na API](#endereço-de-entrega-na-api). Omita `mesa`.

```json
{
  "estabelecimentoId": 1,
  "itens": [
    { "produtoId": 1, "quantidade": 2 },
    { "produtoId": 3, "quantidade": 1 }
  ]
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

Cancela um pedido. Apenas o cliente que fez o pedido pode cancelá-lo, e somente se o status for PENDENTE.

Authorization:

* Type: Bearer Token

Responses:

* 200 OK: Pedido cancelado com sucesso.
* 400 Bad Request: O pedido não pode mais ser cancelado (status não é PENDENTE).
* 403 Forbidden: Usuário não é o dono do pedido.
* 404 Not Found: Pedido não encontrado.
