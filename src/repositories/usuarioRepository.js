const pool = require('../db/pool');

async function findAll({ setor } = {}) {
  const params = [];
  let query = `
    SELECT id, matricula, nome, email, setor, perfil, pontos, nivel, created_at
    FROM usuarios
  `;
  if (setor) {
    params.push(setor);
    query += ` WHERE setor = $${params.length}`;
  }
  query += ' ORDER BY pontos DESC';
  const { rows } = await pool.query(query, params);
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(
    'SELECT id, matricula, nome, email, setor, perfil, pontos, nivel, created_at FROM usuarios WHERE id = $1',
    [id]
  );
  return rows[0] || null;
}

async function findByMatricula(matricula) {
  const { rows } = await pool.query('SELECT * FROM usuarios WHERE matricula = $1', [matricula]);
  return rows[0] || null;
}

async function create({ matricula, nome, email, pin_hash, setor, perfil }) {
  const { rows } = await pool.query(
    `INSERT INTO usuarios (matricula, nome, email, pin_hash, setor, perfil)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, matricula, nome, email, setor, perfil, pontos, nivel, created_at`,
    [matricula, nome, email, pin_hash, setor, perfil || 'funcionario']
  );
  return rows[0];
}

async function update(id, { nome, email, setor }) {
  const { rows } = await pool.query(
    `UPDATE usuarios
     SET nome  = COALESCE($1, nome),
         email = COALESCE($2, email),
         setor = COALESCE($3, setor)
     WHERE id = $4
     RETURNING id, matricula, nome, email, setor, perfil, pontos, nivel, created_at`,
    [nome, email, setor, id]
  );
  return rows[0] || null;
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);
  return rowCount > 0;
}

async function addPontos(usuario_id, quantidade, origem, referencia_id, client = pool) {
  await client.query(
    'UPDATE usuarios SET pontos = pontos + $1 WHERE id = $2',
    [quantidade, usuario_id]
  );
  await client.query(
    `INSERT INTO transacoes_pontos (usuario_id, quantidade, origem, referencia_id)
     VALUES ($1, $2, $3, $4)`,
    [usuario_id, quantidade, origem, referencia_id]
  );
}

module.exports = { findAll, findById, findByMatricula, create, update, remove, addPontos };
