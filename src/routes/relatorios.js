const router = require('express').Router();
const { authenticate, authorize } = require('../middlewares/auth');
const relatorioController = require('../controllers/relatorioController');

/**
 * @openapi
 * /relatorios/dashboard:
 *   get:
 *     tags: [Relatorios]
 *     summary: Dashboard executivo
 *     description: |
 *       Retorna totais agregados, distribuição por status,
 *       top 5 colaboradores e as 5 ideias mais quentes (maior score híbrido).
 *     responses:
 *       200:
 *         description: Dados do dashboard
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_ideias:
 *                   type: integer
 *                 total_validacoes:
 *                   type: integer
 *                 ideias_por_status:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       status:
 *                         type: string
 *                       total:
 *                         type: integer
 *                 top_colaboradores:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Usuario'
 *                 ideias_mais_quentes:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Ideia'
 */
router.get('/dashboard', authenticate, authorize('gestor', 'admin'), relatorioController.dashboard);

/**
 * @openapi
 * /relatorios/ideias:
 *   get:
 *     tags: [Relatorios]
 *     summary: Relatório de ideias com filtros de período e setor
 *     parameters:
 *       - in: query
 *         name: setor
 *         schema:
 *           type: string
 *         description: Filtrar por setor
 *       - in: query
 *         name: de
 *         schema:
 *           type: string
 *           format: date
 *         description: Data início (YYYY-MM-DD)
 *         example: "2024-01-01"
 *       - in: query
 *         name: ate
 *         schema:
 *           type: string
 *           format: date
 *         description: Data fim (YYYY-MM-DD)
 *         example: "2024-12-31"
 *     responses:
 *       200:
 *         description: Relatório de ideias
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Ideia'
 */
router.get('/ideias', authenticate, authorize('gestor', 'admin'), relatorioController.relatorioIdeias);

/**
 * @openapi
 * /relatorios/usuarios:
 *   get:
 *     tags: [Relatorios]
 *     summary: Relatório de usuários com contagem de ideias e validações
 *     responses:
 *       200:
 *         description: Relatório de usuários
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 allOf:
 *                   - $ref: '#/components/schemas/Usuario'
 *                   - type: object
 *                     properties:
 *                       ideias_criadas:
 *                         type: integer
 *                       validacoes_feitas:
 *                         type: integer
 */
router.get('/usuarios', authenticate, authorize('gestor', 'admin'), relatorioController.relatorioUsuarios);

module.exports = router;
