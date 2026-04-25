const router = require('express').Router();
const { authenticate, authorize } = require('../middlewares/auth');
const ideiaController = require('../controllers/ideiaController');

/**
 * @openapi
 * /ideias:
 *   get:
 *     tags: [Ideias]
 *     summary: Listar ideias com filtros opcionais
 *     parameters:
 *       - in: query
 *         name: setor
 *         schema:
 *           type: string
 *         description: Filtrar por setor
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [sugestao, em_analise, em_implantacao, conhecimento_org, rejeitada]
 *         description: Filtrar por status
 *       - in: query
 *         name: ordem
 *         schema:
 *           type: string
 *           enum: [recentes, validacoes, score]
 *         description: Critério de ordenação (padrão recentes)
 *     responses:
 *       200:
 *         description: Lista de ideias
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Ideia'
 */
router.get('/', authenticate, ideiaController.listar);

/**
 * @openapi
 * /ideias/{id}:
 *   get:
 *     tags: [Ideias]
 *     summary: Detalhe de uma ideia
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Dados da ideia
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Ideia'
 *       404:
 *         description: Ideia não encontrada
 */
router.get('/:id', authenticate, ideiaController.buscar);

/**
 * @openapi
 * /ideias:
 *   post:
 *     tags: [Ideias]
 *     summary: Submeter nova ideia
 *     description: Cria ideia com anonimato ativado e concede +10 pontos ao autor.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [titulo, resumo, complexidade]
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: Automação de relatórios
 *               resumo:
 *                 type: string
 *                 example: Usar scripts para gerar relatórios semanais automaticamente
 *               beneficios:
 *                 type: string
 *                 example: Economia de 4h/semana por analista
 *               complexidade:
 *                 type: string
 *                 enum: [baixa, media, alta]
 *                 example: media
 *               setor:
 *                 type: string
 *                 example: TI
 *     responses:
 *       201:
 *         description: Ideia criada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Ideia'
 *       400:
 *         description: Campos obrigatórios ausentes ou inválidos
 */
router.post('/', authenticate, ideiaController.criar);

/**
 * @openapi
 * /ideias/{id}/status:
 *   patch:
 *     tags: [Ideias]
 *     summary: Avançar status da ideia (gestor ou admin)
 *     description: |
 *       Avança o status e concede pontos ao autor:
 *       - em_analise → +20 pts
 *       - em_implantacao → +50 pts
 *       - conhecimento_org → +100 pts
 *       - rejeitada → requer justificativa, sem pontos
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
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [em_analise, em_implantacao, conhecimento_org, rejeitada]
 *               justificativa:
 *                 type: string
 *                 description: Obrigatória quando status = rejeitada
 *     responses:
 *       200:
 *         description: Status atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Ideia'
 *       400:
 *         description: Status inválido ou justificativa ausente
 *       403:
 *         description: Acesso negado
 *       404:
 *         description: Ideia não encontrada
 */
router.patch('/:id/status', authenticate, authorize('gestor', 'admin'), ideiaController.atualizarStatus);

/**
 * @openapi
 * /ideias/{id}/validar:
 *   post:
 *     tags: [Ideias]
 *     summary: Validar uma ideia
 *     description: |
 *       O usuário autenticado valida a ideia. Regras:
 *       - Autor não pode validar a própria ideia
 *       - Não pode validar a mesma ideia duas vezes
 *       - Concede +2 pontos ao validador
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Validação registrada
 *       404:
 *         description: Ideia não encontrada
 *       409:
 *         description: Usuário já validou esta ideia
 *       422:
 *         description: Autor não pode validar a própria ideia
 */
router.post('/:id/validar', authenticate, ideiaController.validar);

/**
 * @openapi
 * /ideias/{id}/validacoes:
 *   get:
 *     tags: [Ideias]
 *     summary: Listar quem validou a ideia
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de validações
 *       404:
 *         description: Ideia não encontrada
 */
router.get('/:id/validacoes', authenticate, ideiaController.listarValidacoes);

/**
 * @openapi
 * /ideias/{id}/comentarios:
 *   get:
 *     tags: [Ideias]
 *     summary: Listar comentários da ideia
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de comentários
 *       404:
 *         description: Ideia não encontrada
 */
router.get('/:id/comentarios', authenticate, ideiaController.listarComentarios);

/**
 * @openapi
 * /ideias/{id}/comentarios:
 *   post:
 *     tags: [Ideias]
 *     summary: Adicionar comentário à ideia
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
 *             required: [conteudo]
 *             properties:
 *               conteudo:
 *                 type: string
 *                 example: Excelente ideia! Já tentamos algo similar no setor de Logística.
 *     responses:
 *       201:
 *         description: Comentário criado
 *       400:
 *         description: Conteúdo obrigatório
 *       404:
 *         description: Ideia não encontrada
 */
router.post('/:id/comentarios', authenticate, ideiaController.criarComentario);

/**
 * @openapi
 * /ideias/{id}/comentarios/{comentarioId}:
 *   delete:
 *     tags: [Ideias]
 *     summary: Remover comentário (autor do comentário ou admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: comentarioId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Comentário removido
 *       403:
 *         description: Sem permissão para remover
 *       404:
 *         description: Comentário não encontrado
 */
router.delete('/:id/comentarios/:comentarioId', authenticate, ideiaController.removerComentario);

module.exports = router;
