const pool = require('../db/pool');

async function findByIdeia(ideia_id) {
  const { rows } = await pool.query(
    `SELECT v.id, v.created_at,
            u.id AS usuario_id, u.nome, u.setor
     FROM validacoes v
     JOIN usuarios u ON u.id = v.usuario_id
     WHERE v.ideia_id = $1
     ORDER BY v.created_at DESC`,
    [ideia_id]
  );
  return rows;
}

async function exists(ideia_id, usuario_id) {
  const { rows } = await pool.query(
    'SELECT 1 FROM validacoes WHERE ideia_id = $1 AND usuario_id = $2',
    [ideia_id, usuario_id]
  );
  return rows.length > 0;
}

async function create(ideia_id, usuario_id) {
  const { rows } = await pool.query(
    'INSERT INTO validacoes (ideia_id, usuario_id) VALUES ($1, $2) RETURNING *',
    [ideia_id, usuario_id]
  );
  return rows[0];
}

async function countByIdeia(ideia_id) {
  const { rows } = await pool.query(
    'SELECT COUNT(*)::int AS total FROM validacoes WHERE ideia_id = $1',
    [ideia_id]
  );
  return rows[0].total;
}

module.exports = { findByIdeia, exists, create, countByIdeia };
