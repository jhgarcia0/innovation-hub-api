# C4 — Nível 3: Diagrama de Componente

## Innovation HUB API — Visão interna dos componentes

```mermaid
C4Component
  title Diagrama de Componente — Innovation HUB API (Node.js/Express)

  Container_Ext(cliente, "Cliente HTTP", "Mobile / Browser / Supertest", "Envia requisições REST para a API.")
  ContainerDb_Ext(db, "PostgreSQL", "Banco de dados relacional.")

  Container_Boundary(api, "Innovation HUB API") {

    Component(router, "Express Router", "Express.js", "Registra e despacha as rotas para os controllers corretos. Agrupa: /auth, /usuarios, /ideias, /marketplace, /relatorios.")

    Component(authMiddleware, "Auth Middleware", "JWT / jsonwebtoken", "Valida o Bearer Token em cada requisição protegida. Injeta req.usuario com id, perfil e nome.")

    Component(authorizeMiddleware, "Authorize Middleware", "Express Middleware", "Verifica se req.usuario.perfil está na lista de perfis permitidos. Retorna 403 se não autorizado.")

    Component(errorHandler, "Error Handler", "Express Error Middleware", "Middleware global que captura erros propagados via next(err). Retorna resposta JSON com status e mensagem.")

    Component(authController, "Auth Controller", "Node.js Module", "Recebe matrícula + PIN, valida com bcrypt, emite JWT.")
    Component(usuarioController, "Usuario Controller", "Node.js Module", "CRUD de usuários. Faz hash do PIN com bcrypt ao criar.")
    Component(ideiaController, "Ideia Controller", "Node.js Module", "Criação, listagem, mudança de status, validação e comentários. Orquestra a concessão de pontos.")
    Component(marketplaceController, "Marketplace Controller", "Node.js Module", "Listagem e criação de benefícios. Delega o resgate (transação atômica) ao repository.")
    Component(relatorioController, "Relatorio Controller", "Node.js Module", "Queries agregadas para dashboard e relatórios de ideias e usuários.")

    Component(usuarioRepo, "Usuario Repository", "Node.js Module", "Queries SQL para usuarios e transacoes_pontos. Expõe addPontos() usado por outros controllers.")
    Component(ideiaRepo, "Ideia Repository", "Node.js Module", "Queries SQL para ideias. Aplica lógica de anonimato nas respostas.")
    Component(validacaoRepo, "Validacao Repository", "Node.js Module", "Queries para validacoes. Verifica existência (UNIQUE) e conta validações.")
    Component(comentarioRepo, "Comentario Repository", "Node.js Module", "Queries para comentarios.")
    Component(marketplaceRepo, "Marketplace Repository", "Node.js Module", "Queries para beneficios e resgates. Implementa transação atômica com BEGIN/COMMIT.")

    Component(dbPool, "DB Pool", "node-postgres (pg)", "Pool de conexões TCP com PostgreSQL. Exportado como singleton e usado por todos os repositories.")

    Component(swaggerDocs, "Swagger Docs", "swagger-jsdoc + swagger-ui-express", "Lê JSDoc das rotas e serve documentação interativa em /api-docs.")
  }

  Rel(cliente, router, "HTTP Request", "JSON / REST")
  Rel(router, authMiddleware, "Passa por authenticate()")
  Rel(authMiddleware, authorizeMiddleware, "Passa por authorize(...perfis)")
  Rel(router, authController, "POST /auth/login")
  Rel(router, usuarioController, "GET|POST|PUT|DELETE /usuarios")
  Rel(router, ideiaController, "GET|POST|PATCH /ideias")
  Rel(router, marketplaceController, "GET|POST /marketplace")
  Rel(router, relatorioController, "GET /relatorios")
  Rel(router, swaggerDocs, "GET /api-docs")

  Rel(authController, usuarioRepo, "findByMatricula()")
  Rel(usuarioController, usuarioRepo, "findAll(), findById(), create(), update(), remove()")
  Rel(ideiaController, ideiaRepo, "findAll(), findById(), findByIdRaw(), create(), updateStatus(), updateScores()")
  Rel(ideiaController, validacaoRepo, "exists(), create(), countByIdeia()")
  Rel(ideiaController, comentarioRepo, "findByIdeia(), findById(), create(), remove()")
  Rel(ideiaController, usuarioRepo, "addPontos()")
  Rel(marketplaceController, marketplaceRepo, "findBeneficios(), createBeneficio(), updateBeneficio(), resgatar(), findResgatesByUsuario()")
  Rel(relatorioController, dbPool, "pool.query() direto para queries agregadas")

  Rel(usuarioRepo, dbPool, "pool.query()")
  Rel(ideiaRepo, dbPool, "pool.query()")
  Rel(validacaoRepo, dbPool, "pool.query()")
  Rel(comentarioRepo, dbPool, "pool.query()")
  Rel(marketplaceRepo, dbPool, "pool.connect() para transações")

  Rel(dbPool, db, "TCP / SQL")
  Rel(router, errorHandler, "next(err)")
```

## Fluxo de uma requisição protegida

```
Cliente
  │
  ▼
Express Router  ──── serve /api-docs ────► Swagger UI
  │
  ├─► authenticate()          ← verifica Bearer JWT → injeta req.usuario
  │
  ├─► authorize('gestor','admin')  ← verifica req.usuario.perfil
  │
  ▼
Controller (ex: ideiaController.atualizarStatus)
  │
  ├─► ideiaRepository.findByIdRaw()   → pool.query() → PostgreSQL
  ├─► ideiaRepository.updateStatus()  → pool.query() → PostgreSQL
  └─► usuarioRepository.addPontos()   → pool.query() → PostgreSQL
        │
        └─► INSERT transacoes_pontos  → PostgreSQL
  │
  ▼
res.json(dadosAtualizados)  ──► Cliente
```

## Responsabilidades dos componentes

| Componente | Responsabilidade |
|---|---|
| Router | Roteamento e montagem dos middlewares por rota |
| Auth Middleware | Autenticação stateless via JWT |
| Authorize Middleware | Controle de acesso por perfil (RBAC simples) |
| Error Handler | Centralização de erros — evita try/catch duplicado nos controllers |
| Controllers | Validação de entrada, orquestração de regras de negócio, formatação da resposta |
| Repositories | Encapsulam SQL puro — única camada que conhece o schema do banco |
| DB Pool | Gerencia conexões de forma eficiente; suporta transações explícitas via `client = pool.connect()` |
| Swagger Docs | Documentação viva gerada a partir do JSDoc das rotas |
