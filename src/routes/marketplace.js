const router = require('express').Router();
const { authenticate, authorize } = require('../middlewares/auth');
const marketplaceController = require('../controllers/marketplaceController');

/**
 * @openapi
 * /marketplace/beneficios:
 *   get:
 *     tags: [Marketplace]
 *     summary: Listar benefícios ativos
 *     responses:
 *       200:
 *         description: Lista de benefícios disponíveis
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Beneficio'
 */
router.get('/beneficios', authenticate, marketplaceController.listarBeneficios);

/**
 * @openapi
 * /marketplace/beneficios:
 *   post:
 *     tags: [Marketplace]
 *     summary: Criar benefício (somente admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, custo_pontos]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Vale Presente R$50
 *               descricao:
 *                 type: string
 *                 example: Vale presente em loja parceira
 *               custo_pontos:
 *                 type: integer
 *                 example: 200
 *               estoque:
 *                 type: integer
 *                 nullable: true
 *                 example: 50
 *     responses:
 *       201:
 *         description: Benefício criado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Beneficio'
 *       400:
 *         description: Campos obrigatórios ausentes
 *       403:
 *         description: Acesso negado
 */
router.post('/beneficios', authenticate, authorize('admin'), marketplaceController.criarBeneficio);

/**
 * @openapi
 * /marketplace/beneficios/{id}:
 *   put:
 *     tags: [Marketplace]
 *     summary: Atualizar benefício (somente admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *               descricao:
 *                 type: string
 *               custo_pontos:
 *                 type: integer
 *               estoque:
 *                 type: integer
 *               ativo:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Benefício atualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Beneficio'
 *       404:
 *         description: Benefício não encontrado
 */
router.put('/beneficios/:id', authenticate, authorize('admin'), marketplaceController.atualizarBeneficio);

/**
 * @openapi
 * /marketplace/beneficios/{id}/resgatar:
 *   post:
 *     tags: [Marketplace]
 *     summary: Resgatar benefício
 *     description: |
 *       Realiza o resgate em uma transação atômica:
 *       verifica saldo, debita pontos, decrementa estoque e registra o resgate.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Resgate realizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Resgate'
 *       404:
 *         description: Benefício não encontrado ou inativo
 *       422:
 *         description: Saldo insuficiente ou sem estoque
 */
router.post('/beneficios/:id/resgatar', authenticate, marketplaceController.resgatar);

/**
 * @openapi
 * /marketplace/meus-resgates:
 *   get:
 *     tags: [Marketplace]
 *     summary: Histórico de resgates do usuário autenticado
 *     responses:
 *       200:
 *         description: Lista de resgates
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 allOf:
 *                   - $ref: '#/components/schemas/Resgate'
 *                   - type: object
 *                     properties:
 *                       beneficio_nome:
 *                         type: string
 *                       beneficio_descricao:
 *                         type: string
 */
router.get('/meus-resgates', authenticate, marketplaceController.meusResgates);

module.exports = router;
