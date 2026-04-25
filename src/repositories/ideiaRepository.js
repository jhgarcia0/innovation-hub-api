const pool = require('../db/pool');

const SCORE_EXPR = `ROUND((i.ai_score * 0.7 + i.social_score * 0.3)::numeric, 2)`;

const SELECT_FIELDS = `
  i.id, i.titulo, i.resumo, i.beneficios, i.complexidade, i.setor,
  i.ai_score, i.social_score,
  ${SCORE_EXPR} AS score_hibrido,
  i.status, i.anonimo, i.justificativa_rejeicao, i.created_at, i.updated_at,
  CASE WHEN i.anonimo = false THEN i.autor_id ELSE NULL END AS autor_id,
  CASE WHEN i.anonimo = false THEN u.nome    ELSE NULL END AS autor_nome,
  COUNT(v.id)::int AS validacoes_count
`;

async function findAll({ setor, status, ordem } = {}) {
  const params = [];
  const conditions = [];

  if (setor) {
    params.push(setor);
    conditions.push(`i.setor = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`i.status = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = 'i.created_at DESC';
  if (ordem === 'validacoes') orderBy = 'validacoes_count DESC';
  else if (ordem === 'score') orderBy = `score_hibrido DESC`;

  const { rows } = await pool.query(
    `SELECT ${SELECT_FIELDS}
     FROM ideias i
     LEFT JOIN usuarios u ON u.id = i.autor_id
     LEFT JOIN validacoes v ON v.ideia_id = i.id
     ${where}
     GROUP BY i.id, u.nome
     ORDER BY ${orderBy}`,
    params
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT ${SELECT_FIELDS}
     FROM ideias i
     LEFT JOIN usuarios u ON u.id = i.autor_id
     LEFT JOIN validacoes v ON v.ideia_id = i.id
     WHERE i.id = $1
     GROUP BY i.id, u.nome`,
    [id]
  );
  return rows[0] || null;
}

// Retorna todos os campos sem aplicar a lógica de anonimato (uso interno)
async function findByIdRaw(id) {
  const { rows } = await pool.query('SELECT * FROM ideias WHERE id = $1', [id]);
  return rows[0] || null;
}

async function create({ titulo, resumo, beneficios, complexidade, setor, autor_id }) {
  const { rows } = await pool.query(
    `INSERT INTO ideias (titulo, resumo, beneficios, complexidade, setor, autor_id, anonimo)
     VALUES ($1, $2, $3, $4, $5, $6, true)
     RETURNING *`,
    [titulo, resumo, beneficios, complexidade, setor, autor_id]
  );
  return rows[0];
}

async function updateStatus(id, status, justificativa = null) {
  // Anonimato é removido apenas quando a ideia avança além da análise
  const anonimo = status === 'sugestao' || status === 'em_analise';
  const { rows } = await pool.query(
    `UPDATE ideias
     SET status = $1, anonimo = $2, justificativa_rejeicao = $3, updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [status, anonimo, justificativa, id]
  );
  return rows[0] || null;
}

async function updateScores(id, ai_score, social_score) {
  const { rows } = await pool.query(
    `UPDATE ideias
     SET ai_score = $1, social_score = $2, updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [ai_score, social_score, id]
  );
  return rows[0] || null;
}

module.exports = { findAll, findById, findByIdRaw, create, updateStatus, updateScores };
