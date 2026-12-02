# Sistema de Gerenciamento de Estoque

Desafio full stack: sistema para controlar o estoque de produtos alimentícios de um supermercado.

## Tecnologias

- Front-end: Vue 3 (Options API), TypeScript, Pinia, Vuetify
- Back-end: NestJS, TypeORM
- Banco: PostgreSQL
- Docker

## Rodando com Docker

Precisa ter o Docker Desktop instalado.

```bash
git clone https://github.com/JonatasAlvim/Sistema_Gerenciamento_Estoque.git
cd Sistema_Gerenciamento_Estoque
cp .env.example .env
docker compose up --build
```

No Windows, troque o `cp` por `copy`.

Depois que aparecer `Nest application successfully started`, o sistema fica em http://localhost:5173 e a API em http://localhost:3000.

As migrations rodam sozinhas quando o back-end sobe. Elas criam as tabelas e já cadastram os estados e cidades do IBGE, algumas categorias, localizações e um fornecedor de exemplo. Não vem nenhum usuário, então é só clicar em "Criar conta" na tela de login.

Para apagar o banco e começar do zero: `docker compose down -v`.

## Rodando sem Docker

Precisa do Node 22+ e do PostgreSQL.

Back-end:

```bash
cd backend
cp .env.example .env
npm install
npm run migration:run
npm run start:dev
```

No `.env` coloque os dados do seu PostgreSQL.

Front-end:

```bash
cd frontend
npm install
npm run dev
```

## O que o sistema faz

- Login com JWT
- Cadastro, listagem e edição de usuários, com contato e endereço (escolhe o estado e depois a cidade)
- Cadastro de produtos com preço, validade, estoque mínimo, categoria e informações nutricionais
- Listagem de produtos com filtro por nome, status e preço, e alerta de validade próxima e estoque baixo
- Recebimento de mercadorias do fornecedor (lote, quantidade, preço de custo e de venda)
- Entrada, saída e perda de produtos, atualizando o saldo
- Histórico das movimentações com filtros
- Tela de estoque atual e dashboard

## Como funciona o estoque

O recebimento só registra o que chegou do fornecedor. O produto entra no saldo quando é feita a **entrada**, escolhendo onde ele vai ficar guardado (corredor, prateleira e seção). Assim dá para saber onde está cada lote.

Algumas regras:

- a entrada não pode passar da quantidade recebida
- a saída não pode ser maior que o saldo
- a validade do produto não pode ser alterada depois de cadastrada
- produto excluído fica só inativo
- movimentação não pode ser excluída

## Alguns detalhes

- O projeto usa Repository, Service, DTO e uma conexão única com o banco (DataSource do TypeORM).
- Cadastro de usuário, recebimento e movimentações usam transação, então se der erro no meio nada é salvo.
- Nas movimentações o saldo é travado (`pessimistic_write`) para dois usuários não mexerem no mesmo saldo ao mesmo tempo.
- Cada movimentação salva quem fez, o tipo e a data e hora do registro.
- As listagens de produtos, usuários e histórico são paginadas.
- Só login, cadastro de usuário e a busca de estados e cidades funcionam sem estar logado.
- Como o desafio pede só os CRUDs de usuários e produtos, categorias, localizações e fornecedores vêm das migrations (também dá para cadastrar pela API).

## Commits

Padrão usado: `tipo: descrição` (feat, fix, refactor, docs, test, build, review).
