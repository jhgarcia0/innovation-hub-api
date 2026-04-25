const pool = require('../db/pool');

async function dashboard(req, res, next) {
  try {
    const [
      { rows: [totais] },
      { rows: porStatus },
      { rows: topColaboradores },
      { rows: ideiasQuentes },
    ] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM ideias)     AS total_ideias,
          (SELECT COUNT(*)::int FROM validacoes) AS total_validacoes
      `),
      pool.query(`
        SELECT status, COUNT(*)::int AS total
        FROM ideias
        GROUP BY status
        ORDER BY total DESC
      `),
      pool.query(`
        SELECT id, nome, setor, pontos, nivel
        FROM usuarios
        ORDER BY pontos DESC
        LIMIT 5
      `),
      pool.query(`
        SELECT i.id, i.titulo, i.status,
               ROUND((i.ai_score * 0.7 + i.social_score * 0.3)::numeric, 2) AS score_hibrido,
               COUNT(v.id)::int AS validacoes_count
        FROM ideias i
        LEFT JOIN validacoes v ON v.ideia_id = i.id
        GROUP BY i.id
        ORDER BY score_hibrido DESC
        LIMIT 5
      `),
    ]);

    res.json({
      total_ideias: totais.total_ideias,
      total_validacoes: totais.total_validacoes,
      ideias_por_status: porStatus,
      top_colaboradores: topColaboradores,
      ideias_mais_quentes: ideiasQuentes,
    });
  } catch (err) {
    next(err);
  }
}

async function relatorioIdeias(req, res, next) {
  try {
    const { setor, de, ate } = req.query;
    const params = [];
    const conditions = [];

    if (setor) {
      params.push(setor);
      conditions.push(`i.setor = $${params.length}`);
    }
    if (de) {
      params.push(de);
      conditions.push(`i.created_at >= $${params.length}`);
    }
    if (ate) {
      params.push(ate);
      conditions.push(`i.created_at <= $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const { rows } = await pool.query(
      `SELECT i.id, i.titulo, i.status, i.complexidade, i.setor,
              ROUND((i.ai_score * 0.7 + i.social_score * 0.3)::numeric, 2) AS score_hibrido,
              i.created_at,
              COUNT(v.id)::int AS validacoes_count
       FROM ideias i
       LEFT JOIN validacoes v ON v.ideia_id = i.id
       ${where}
       GROUP BY i.id
       ORDER BY i.created_at DESC`,
      params
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function relatorioUsuarios(req, res, next) {
  try {
    const { rows } = await pool.query(`
      SELECT
        u.id, u.nome, u.matricula, u.setor, u.pontos, u.nivel,
        COUNT(DISTINCT i.id)::int  AS ideias_criadas,
        COUNT(DISTINCT v.id)::int  AS validacoes_feitas
      FROM usuarios u
      LEFT JOIN ideias    i ON i.autor_id   = u.id
      LEFT JOIN validacoes v ON v.usuario_id = u.id
      GROUP BY u.id
      ORDER BY u.pontos DESC
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { dashboard, relatorioIdeias, relatorioUsuarios };
