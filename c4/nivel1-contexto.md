# C4 — Nível 1: Diagrama de Contexto

## Innovation HUB — Plataforma de Inovação Corporativa (Eurofarma)

```mermaid
C4Context
  title Diagrama de Contexto — Innovation HUB

  Person(colaborador, "Colaborador", "Funcionário da Eurofarma que submete ideias, valida sugestões de colegas e resgata recompensas no marketplace.")
  Person(gestor, "Gestor de Inovação", "Responsável por avaliar e avançar o status das ideias submetidas. Acessa relatórios e dashboard.")
  Person(admin, "Administrador", "Gerencia usuários, benefícios do marketplace e configurações da plataforma.")

  System(innovationHub, "Innovation HUB API", "API REST construída com Node.js/Express. Centraliza a gestão de ideias, pontuação, validações, comentários e o marketplace de recompensas.")

  System_Ext(postgres, "PostgreSQL", "Banco de dados relacional. Persiste usuários, ideias, validações, comentários, benefícios, resgates e o ledger de transações de pontos.")
  System_Ext(ia, "Serviço de IA (Gemini)", "Serviço externo opcional de Inteligência Artificial que avalia a qualidade e relevância das ideias submetidas, gerando o ai_score (0-100).")

  Rel(colaborador, innovationHub, "Submete ideias, valida, comenta e resgata benefícios", "HTTPS / JSON")
  Rel(gestor, innovationHub, "Avança status de ideias e consulta relatórios", "HTTPS / JSON")
  Rel(admin, innovationHub, "Gerencia usuários e marketplace", "HTTPS / JSON")
  Rel(innovationHub, postgres, "Lê e grava dados", "TCP / SQL (driver pg)")
  Rel(innovationHub, ia, "Envia ideia para avaliação e recebe ai_score", "HTTPS / REST")
```

## Descrição dos atores e sistemas

| Elemento | Tipo | Descrição |
|---|---|---|
| Colaborador | Pessoa | Usuário com perfil `funcionario`. Submete ideias anonimamente, valida ideias de colegas e acumula pontos. |
| Gestor de Inovação | Pessoa | Usuário com perfil `gestor`. Analisa ideias e altera seu status dentro do fluxo. Acessa dashboard e relatórios. |
| Administrador | Pessoa | Usuário com perfil `admin`. Cria/remove usuários, gerencia o marketplace de benefícios. |
| Innovation HUB API | Sistema | Núcleo da plataforma. Expõe endpoints REST protegidos por JWT. |
| PostgreSQL | Sistema Externo | Banco relacional que armazena todos os dados persistentes da plataforma. |
| Serviço de IA (Gemini) | Sistema Externo | Avalia ideias submetidas e retorna uma pontuação de qualidade (`ai_score`). Integração opcional. |
