# C4 — Nível 2: Diagrama de Container

## Innovation HUB — Visão dos Containers

```mermaid
C4Container
  title Diagrama de Container — Innovation HUB

  Person(colaborador, "Colaborador / Gestor / Admin", "Usuários da plataforma com diferentes perfis de acesso.")

  System_Boundary(hub, "Innovation HUB") {
    Container(clienteWeb, "Cliente (Mobile / Totem)", "React Native / Browser", "Interface que o usuário utiliza para interagir com a plataforma. Consome a API REST via HTTPS.")

    Container(api, "Innovation HUB API", "Node.js 20 + Express 4", "API REST stateless. Implementa toda a lógica de negócio: autenticação JWT, gestão de ideias, pontuação progressiva, validações, comentários e marketplace.")

    ContainerDb(db, "PostgreSQL 16", "Banco Relacional", "Armazena todas as entidades do domínio: usuarios, ideias, validacoes, comentarios, beneficios, resgates e transacoes_pontos.")
  }

  System_Ext(ia, "Gemini AI", "Serviço externo de avaliação de ideias. Retorna ai_score para cada ideia submetida.")

  Rel(colaborador, clienteWeb, "Usa", "HTTPS")
  Rel(clienteWeb, api, "Requisições REST", "HTTPS / JSON")
  Rel(api, db, "Lê e grava", "TCP / SQL via pg Pool")
  Rel(api, ia, "Avalia ideia (opcional)", "HTTPS / REST / JSON")
```

## Fluxos principais entre containers

### Fluxo 1 — Submissão de Ideia
```
Cliente → POST /ideias → API
  API → INSERT ideias (anonimo=true) → PostgreSQL
  API → UPDATE usuarios SET pontos+10 → PostgreSQL
  API → INSERT transacoes_pontos (publicacao_ideia) → PostgreSQL
  API (opcional) → POST /evaluate → Gemini AI → ai_score
  API → UPDATE ideias SET ai_score → PostgreSQL
  API → 201 Created { ideia } → Cliente
```

### Fluxo 2 — Validação de Ideia
```
Cliente → POST /ideias/:id/validar → API
  API → SELECT ideias (verifica autor) → PostgreSQL
  API → SELECT validacoes (verifica duplicidade) → PostgreSQL
  API → INSERT validacoes → PostgreSQL
  API → UPDATE ideias SET social_score → PostgreSQL
  API → UPDATE usuarios SET pontos+2 → PostgreSQL
  API → INSERT transacoes_pontos (validacao_ideia) → PostgreSQL
  API → 201 Created → Cliente
```

### Fluxo 3 — Resgate de Benefício (transação atômica)
```
Cliente → POST /marketplace/beneficios/:id/resgatar → API
  API → BEGIN TRANSACTION → PostgreSQL
  API → SELECT beneficios FOR UPDATE → PostgreSQL  (lock)
  API → SELECT usuarios FOR UPDATE → PostgreSQL    (lock)
  API → UPDATE usuarios SET pontos-X → PostgreSQL
  API → INSERT transacoes_pontos (resgate, -X) → PostgreSQL
  API → UPDATE beneficios SET estoque-1 → PostgreSQL
  API → INSERT resgates → PostgreSQL
  API → COMMIT → PostgreSQL
  API → 201 Created { resgate } → Cliente
```

## Decisões arquiteturais

| Decisão | Justificativa |
|---|---|
| API stateless com JWT | Facilita escalabilidade horizontal e elimina sessões no servidor. |
| Driver `pg` puro (sem ORM) | Controle total sobre as queries SQL; permite transações explícitas (BEGIN/COMMIT). |
| Pool de conexões | Reutiliza conexões TCP com o PostgreSQL, reduzindo latência. |
| Transação atômica no resgate | Garante consistência entre saldo do usuário, estoque do benefício e registro do resgate. |
| Anonimato por flag `anonimo` | A identidade do autor fica no banco, mas é ocultada nas respostas enquanto `anonimo=true`. |
