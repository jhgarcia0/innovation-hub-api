const pool = require('./pool');

const sql = `
  CREATE TABLE IF NOT EXISTS usuarios (
    id          SERIAL PRIMARY KEY,
    matricula   VARCHAR(20)  UNIQUE NOT NULL,
    nome        VARCHAR(255) NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    pin_hash    VARCHAR(255) NOT NULL,
    setor       VARCHAR(100),
    perfil      VARCHAR(20)  NOT NULL DEFAULT 'funcionario'
                  CHECK (perfil IN ('funcionario', 'gestor', 'admin')),
    pontos      INTEGER      NOT NULL DEFAULT 0,
    nivel       INTEGER      NOT NULL DEFAULT 1,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS ideias (
    id                    SERIAL PRIMARY KEY,
    titulo                VARCHAR(255) NOT NULL,
    resumo                TEXT         NOT NULL,
    beneficios            TEXT,
    complexidade          VARCHAR(10)  NOT NULL
                            CHECK (complexidade IN ('baixa', 'media', 'alta')),
    setor                 VARCHAR(100),
    ai_score              NUMERIC(5,2) NOT NULL DEFAULT 0
                            CHECK (ai_score >= 0 AND ai_score <= 100),
    social_score          NUMERIC(5,2) NOT NULL DEFAULT 0
                            CHECK (social_score >= 0 AND social_score <= 100),
    status                VARCHAR(30)  NOT NULL DEFAULT 'sugestao'
                            CHECK (status IN ('sugestao','em_analise','em_implantacao','conhecimento_org','rejeitada')),
    autor_id              INTEGER REFERENCES usuarios(id),
    anonimo               BOOLEAN      NOT NULL DEFAULT TRUE,
    justificativa_rejeicao TEXT,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS validacoes (
    id          SERIAL PRIMARY KEY,
    ideia_id    INTEGER NOT NULL REFERENCES ideias(id) ON DELETE CASCADE,
    usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (ideia_id, usuario_id)
  );

  CREATE TABLE IF NOT EXISTS comentarios (
    id          SERIAL PRIMARY KEY,
    ideia_id    INTEGER NOT NULL REFERENCES ideias(id) ON DELETE CASCADE,
    usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    conteudo    TEXT    NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS beneficios (
    id           SERIAL PRIMARY KEY,
    nome         VARCHAR(255) NOT NULL,
    descricao    TEXT,
    custo_pontos INTEGER      NOT NULL CHECK (custo_pontos > 0),
    estoque      INTEGER,
    ativo        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS resgates (
    id           SERIAL PRIMARY KEY,
    usuario_id   INTEGER NOT NULL REFERENCES usuarios(id),
    beneficio_id INTEGER NOT NULL REFERENCES beneficios(id),
    pontos_gastos INTEGER NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS transacoes_pontos (
    id           SERIAL PRIMARY KEY,
    usuario_id   INTEGER NOT NULL REFERENCES usuarios(id),
    quantidade   INTEGER NOT NULL,
    origem       VARCHAR(50) NOT NULL,
    referencia_id INTEGER,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

async function migrate() {
  try {
    await pool.query(sql);
    console.log('Migrations executadas com sucesso!');
    process.exit(0);
  } catch (err) {
    console.error('Erro ao executar migrations:', err);
    process.exit(1);
  }
}

migrate();
