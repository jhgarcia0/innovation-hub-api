const pool = require('../db/pool');

async function findBeneficios() {
  const { rows } = await pool.query(
    'SELECT * FROM beneficios WHERE ativo = true ORDER BY custo_pontos ASC'
  );
  return rows;
}

async function findBeneficioById(id) {
  const { rows } = await pool.query('SELECT * FROM beneficios WHERE id = $1', [id]);
  return rows[0] || null;
}

async function createBeneficio({ nome, descricao, custo_pontos, estoque }) {
  const { rows } = await pool.query(
    `INSERT INTO beneficios (nome, descricao, custo_pontos, estoque)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [nome, descricao, custo_pontos, estoque ?? null]
  );
  return rows[0];
}

async function updateBeneficio(id, { nome, descricao, custo_pontos, estoque, ativo }) {
  const { rows } = await pool.query(
    `UPDATE beneficios
     SET nome         = COALESCE($1, nome),
         descricao    = COALESCE($2, descricao),
         custo_pontos = COALESCE($3, custo_pontos),
         estoque      = COALESCE($4, estoque),
         ativo        = COALESCE($5, ativo)
     WHERE id = $6
     RETURNING *`,
    [nome, descricao, custo_pontos, estoque, ativo, id]
  );
  return rows[0] || null;
}

async function resgatar(usuario_id, beneficio_id) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock no benefício para evitar race condition no estoque
    const { rows: [beneficio] } = await client.query(
      'SELECT * FROM beneficios WHERE id = $1 FOR UPDATE',
      [beneficio_id]
    );
    if (!beneficio || !beneficio.ativo) {
      const err = new Error('Benefício não encontrado ou inativo');
      err.status = 404;
      throw err;
    }
    if (beneficio.estoque !== null && beneficio.estoque <= 0) {
      const err = new Error('Benefício sem estoque disponível');
      err.status = 422;
      throw err;
    }

    // Lock no usuário para evitar race condition no saldo
    const { rows: [usuario] } = await client.query(
      'SELECT pontos FROM usuarios WHERE id = $1 FOR UPDATE',
      [usuario_id]
    );
    if (usuario.pontos < beneficio.custo_pontos) {
      const err = new Error('Saldo de pontos insuficiente');
      err.status = 422;
      throw err;
    }

    // Debitar pontos
    await client.query(
      'UPDATE usuarios SET pontos = pontos - $1 WHERE id = $2',
      [beneficio.custo_pontos, usuario_id]
    );

    // Registrar transação de pontos (negativa)
    await client.query(
      `INSERT INTO transacoes_pontos (usuario_id, quantidade, origem, referencia_id)
       VALUES ($1, $2, 'resgate', $3)`,
      [usuario_id, -beneficio.custo_pontos, beneficio_id]
    );

    // Decrementar estoque se controlado
    if (beneficio.estoque !== null) {
      await client.query(
        'UPDATE beneficios SET estoque = estoque - 1 WHERE id = $1',
        [beneficio_id]
      );
    }

    // Registrar resgate
    const { rows: [resgate] } = await client.query(
      `INSERT INTO resgates (usuario_id, beneficio_id, pontos_gastos)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [usuario_id, beneficio_id, beneficio.custo_pontos]
    );

    await client.query('COMMIT');
    return resgate;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function findResgatesByUsuario(usuario_id) {
  const { rows } = await pool.query(
    `SELECT r.id, r.pontos_gastos, r.created_at,
            b.id AS beneficio_id, b.nome AS beneficio_nome, b.descricao AS beneficio_descricao
     FROM resgates r
     JOIN beneficios b ON b.id = r.beneficio_id
     WHERE r.usuario_id = $1
     ORDER BY r.created_at DESC`,
    [usuario_id]
  );
  return rows;
}

module.exports = {
  findBeneficios,
  findBeneficioById,
  createBeneficio,
  updateBeneficio,
  resgatar,
  findResgatesByUsuario,
};
