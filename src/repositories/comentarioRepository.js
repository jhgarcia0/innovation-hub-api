const pool = require('../db/pool');

async function findByIdeia(ideia_id) {
  const { rows } = await pool.query(
    `SELECT c.id, c.conteudo, c.created_at,
            u.id AS usuario_id, u.nome AS usuario_nome
     FROM comentarios c
     JOIN usuarios u ON u.id = c.usuario_id
     WHERE c.ideia_id = $1
     ORDER BY c.created_at ASC`,
    [ideia_id]
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM comentarios WHERE id = $1', [id]);
  return rows[0] || null;
}

async function create(ideia_id, usuario_id, conteudo) {
  const { rows } = await pool.query(
    `INSERT INTO comentarios (ideia_id, usuario_id, conteudo)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [ideia_id, usuario_id, conteudo]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM comentarios WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findByIdeia, findById, create, remove };
