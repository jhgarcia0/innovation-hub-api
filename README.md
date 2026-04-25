# Innovation HUB API

API REST para a plataforma de inovação corporativa da **Eurofarma**, desenvolvida como entrega acadêmica da disciplina **Microservices & Web — M04** (FIAP Global Solution).

A plataforma permite que colaboradores submetam ideias de melhoria, validem sugestões de colegas, acumulem pontos e resgatem recompensas em um marketplace interno.

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) v18 ou superior
- [PostgreSQL](https://www.postgresql.org/) v14 ou superior
- npm v9 ou superior

---

## Configuração do ambiente

1. Copie o arquivo de exemplo de variáveis de ambiente:

```bash
cp .env.example .env
```

2. Edite o `.env` com as suas credenciais:

```env
# Servidor
PORT=3000

# Banco de dados PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=innovation_hub
DB_USER=postgres
DB_PASSWORD=sua_senha_aqui

# Banco de dados para testes (opcional)
DB_TEST_NAME=innovation_hub_test

# JWT
JWT_SECRET=seu_segredo_super_secreto_aqui
JWT_EXPIRES_IN=8h
```

| Variável | Descrição | Exemplo |
|---|---|---|
| `PORT` | Porta em que o servidor vai ouvir | `3000` |
| `DB_HOST` | Host do PostgreSQL | `localhost` |
| `DB_PORT` | Porta do PostgreSQL | `5432` |
| `DB_NAME` | Nome do banco de dados | `innovation_hub` |
| `DB_USER` | Usuário do PostgreSQL | `postgres` |
| `DB_PASSWORD` | Senha do PostgreSQL | `minhasenha` |
| `DB_TEST_NAME` | Banco para testes de integração | `innovation_hub_test` |
| `JWT_SECRET` | Chave secreta para assinar os tokens JWT | string aleatória longa |
| `JWT_EXPIRES_IN` | Validade do token JWT | `8h` |

---

## Instalação das dependências

```bash
npm install
```

---

## Migrations (criação das tabelas)

Execute o script de migration para criar todas as tabelas no banco configurado:

```bash
npm run migrate
# ou diretamente:
node src/db/migrate.js
```

> O script é idempotente — usa `CREATE TABLE IF NOT EXISTS`, portanto pode ser executado múltiplas vezes sem efeitos colaterais.

---

## Iniciar o servidor

**Produção:**
```bash
npm start
```

**Desenvolvimento (com reload automático via nodemon):**
```bash
npm run dev
```

O servidor iniciará em `http://localhost:3000` (ou na porta configurada em `PORT`).

---

## Testes

**Todos os testes (unitários + integração):**
```bash
npm test
```

**Somente testes unitários** (sem banco de dados):
```bash
npm run test:unit
```

**Somente testes de integração** (com mocks dos repositories):
```bash
npm run test:integration
```

> Os testes de integração usam mocks dos repositories — **não é necessário ter o banco rodando** para executá-los.

---

## Documentação (Swagger UI)

Com o servidor rodando, acesse:

```
http://localhost:3000/api-docs
```

A documentação interativa lista todos os endpoints, schemas, parâmetros e permite testar as requisições diretamente pelo navegador (incluindo autenticação via Bearer Token).

---

## Endpoints

### Auth

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `POST` | `/auth/login` | — | Autenticar com matrícula + PIN. Retorna JWT. |

### Usuários

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `GET` | `/usuarios` | ✅ Qualquer | Lista usuários ordenados por pontos. Filtro: `?setor=` |
| `GET` | `/usuarios/:id` | ✅ Qualquer | Busca usuário por ID |
| `POST` | `/usuarios` | ✅ Admin | Cria novo usuário |
| `PUT` | `/usuarios/:id` | ✅ Admin | Atualiza nome/email/setor |
| `DELETE` | `/usuarios/:id` | ✅ Admin | Remove usuário |

### Ideias

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `GET` | `/ideias` | ✅ Qualquer | Lista ideias. Filtros: `?setor=`, `?status=`, `?ordem=recentes\|validacoes\|score` |
| `GET` | `/ideias/:id` | ✅ Qualquer | Detalhe de uma ideia |
| `POST` | `/ideias` | ✅ Qualquer | Submete nova ideia (anônima, +10 pts ao autor) |
| `PATCH` | `/ideias/:id/status` | ✅ Gestor/Admin | Avança status da ideia (com pontuação progressiva) |
| `POST` | `/ideias/:id/validar` | ✅ Qualquer | Valida ideia de colega (+2 pts ao validador) |
| `GET` | `/ideias/:id/validacoes` | ✅ Qualquer | Lista quem validou a ideia |
| `GET` | `/ideias/:id/comentarios` | ✅ Qualquer | Lista comentários da ideia |
| `POST` | `/ideias/:id/comentarios` | ✅ Qualquer | Adiciona comentário |
| `DELETE` | `/ideias/:id/comentarios/:comentarioId` | ✅ Autor/Admin | Remove comentário |

### Marketplace

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `GET` | `/marketplace/beneficios` | ✅ Qualquer | Lista benefícios ativos |
| `POST` | `/marketplace/beneficios` | ✅ Admin | Cria benefício |
| `PUT` | `/marketplace/beneficios/:id` | ✅ Admin | Atualiza benefício |
| `POST` | `/marketplace/beneficios/:id/resgatar` | ✅ Qualquer | Resgate com transação atômica |
| `GET` | `/marketplace/meus-resgates` | ✅ Qualquer | Histórico de resgates do usuário autenticado |

### Relatórios

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| `GET` | `/relatorios/dashboard` | ✅ Gestor/Admin | Totais, top 5 colaboradores, 5 ideias mais quentes |
| `GET` | `/relatorios/ideias` | ✅ Gestor/Admin | Relatório filtrável por `?setor=`, `?de=`, `?ate=` |
| `GET` | `/relatorios/usuarios` | ✅ Gestor/Admin | Ideias criadas e validações por usuário |

---

## Regras de pontuação

| Evento | Pontos | Destinatário |
|---|---|---|
| Publicar ideia | +10 | Autor |
| Validar ideia de colega | +2 | Validador |
| Ideia avança para `em_analise` | +20 | Autor |
| Ideia avança para `em_implantacao` | +50 | Autor |
| Ideia chega em `conhecimento_org` | +100 | Autor |
| Resgate no marketplace | -X (custo_pontos) | Usuário que resgatou |

---

## Arquitetura

```
                    ┌──────────────────────────────────────────┐
                    │          Innovation HUB API               │
                    │             (Node.js / Express)           │
                    │                                          │
  HTTP Request ───► │  Router                                  │
                    │    │                                     │
                    │    ├─► Auth Middleware (JWT)             │
                    │    ├─► Authorize Middleware (RBAC)       │
                    │    │                                     │
                    │    ├─► Controllers  ──► Repositories ──► │──► PostgreSQL
                    │    │     (lógica)       (SQL puro)       │
                    │    │                                     │
                    │    └─► Error Handler (global)            │
                    │                                          │
                    │  /api-docs ──► Swagger UI               │
                    └──────────────────────────────────────────┘
```

**Fluxo de uma requisição:**
`Cliente → Router → Middleware Auth → Middleware Authorize → Controller → Repository → PostgreSQL`

Os diagramas C4 completos (Contexto, Container e Componente) estão na pasta [`/c4`](./c4/).

---

## Tecnologias utilizadas

| Tecnologia | Versão | Uso |
|---|---|---|
| Node.js | 18+ | Runtime JavaScript no servidor |
| Express | 4.x | Framework web e roteamento |
| PostgreSQL | 14+ | Banco de dados relacional |
| pg (node-postgres) | 8.x | Driver PostgreSQL puro (sem ORM) |
| jsonwebtoken | 9.x | Geração e verificação de tokens JWT |
| bcrypt | 5.x | Hash seguro dos PINs dos usuários |
| swagger-jsdoc | 6.x | Geração da spec OpenAPI a partir do JSDoc |
| swagger-ui-express | 5.x | Interface visual da documentação |
| Jest | 29.x | Framework de testes |
| Supertest | 7.x | Testes HTTP de integração |
| dotenv | 16.x | Carregamento de variáveis de ambiente |
| nodemon | 3.x | Reload automático em desenvolvimento |

---

## Estrutura de pastas

```
innovation-hub-api/
├── src/
│   ├── server.js              # Entry point — chama app.listen()
│   ├── app.js                 # Configura Express, rotas e middlewares
│   ├── db/
│   │   ├── pool.js            # Pool de conexões PostgreSQL (singleton)
│   │   └── migrate.js         # Script de criação das tabelas
│   ├── middlewares/
│   │   ├── auth.js            # authenticate() e authorize()
│   │   └── errorHandler.js    # Handler global de erros
│   ├── repositories/          # Camada de acesso ao banco (SQL puro)
│   │   ├── usuarioRepository.js
│   │   ├── ideiaRepository.js
│   │   ├── validacaoRepository.js
│   │   ├── comentarioRepository.js
│   │   └── marketplaceRepository.js
│   ├── controllers/           # Lógica de negócio e validação de entrada
│   │   ├── authController.js
│   │   ├── usuarioController.js
│   │   ├── ideiaController.js
│   │   ├── marketplaceController.js
│   │   └── relatorioController.js
│   ├── routes/                # Definição das rotas + JSDoc para Swagger
│   │   ├── auth.js
│   │   ├── usuarios.js
│   │   ├── ideias.js
│   │   ├── marketplace.js
│   │   └── relatorios.js
│   └── docs/
│       └── swagger.js         # Configuração do swagger-jsdoc
├── tests/
│   ├── unit/                  # Testes sem banco ou HTTP
│   │   ├── ideiaScore.test.js
│   │   ├── pontos.test.js
│   │   └── validacao.test.js
│   └── integration/           # Testes HTTP com mocks dos repositories
│       ├── auth.test.js
│       ├── usuarios.test.js
│       ├── ideias.test.js
│       └── marketplace.test.js
├── c4/                        # Diagramas de arquitetura C4 (Mermaid)
│   ├── nivel1-contexto.md
│   ├── nivel2-container.md
│   └── nivel3-componente.md
├── .env.example
├── package.json
└── README.md
```
