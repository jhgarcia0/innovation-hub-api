const router = require('express').Router();
const { authenticate, authorize } = require('../middlewares/auth');
const usuarioController = require('../controllers/usuarioController');

/**
 * @openapi
 * /usuarios:
 *   get:
 *     tags: [Usuarios]
 *     summary: Listar usuários ordenados por pontos
 *     parameters:
 *       - in: query
 *         name: setor
 *         schema:
 *           type: string
 *         description: Filtrar por setor
 *     responses:
 *       200:
 *         description: Lista de usuários
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Usuario'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', authenticate, usuarioController.listar);

/**
 * @openapi
 * /usuarios/{id}:
 *   get:
 *     tags: [Usuarios]
 *     summary: Buscar usuário por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Usuário encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       404:
 *         description: Usuário não encontrado
 */
router.get('/:id', authenticate, usuarioController.buscar);

/**
 * @openapi
 * /usuarios:
 *   post:
 *     tags: [Usuarios]
 *     summary: Criar usuário (somente admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [matricula, nome, email, pin]
 *             properties:
 *               matricula:
 *                 type: string
 *                 example: EF099
 *               nome:
 *                 type: string
 *                 example: Carlos Souza
 *               email:
 *                 type: string
 *                 example: carlos@eurofarma.com
 *               pin:
 *                 type: string
 *                 example: "4567"
 *               setor:
 *                 type: string
 *                 example: RH
 *               perfil:
 *                 type: string
 *                 enum: [funcionario, gestor, admin]
 *                 example: funcionario
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       400:
 *         description: Campos obrigatórios ausentes
 *       403:
 *         description: Acesso negado
 *       409:
 *         description: Matrícula ou email já cadastrado
 */
router.post('/', authenticate, authorize('admin'), usuarioController.criar);

/**
 * @openapi
 * /usuarios/{id}:
 *   put:
 *     tags: [Usuarios]
 *     summary: Atualizar nome/email/setor (somente admin)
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
 *               email:
 *                 type: string
 *               setor:
 *                 type: string
 *     responses:
 *       200:
 *         description: Usuário atualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       404:
 *         description: Usuário não encontrado
 */
router.put('/:id', authenticate, authorize('admin'), usuarioController.atualizar);

/**
 * @openapi
 * /usuarios/{id}:
 *   delete:
 *     tags: [Usuarios]
 *     summary: Remover usuário (somente admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Usuário removido com sucesso
 *       404:
 *         description: Usuário não encontrado
 */
router.delete('/:id', authenticate, authorize('admin'), usuarioController.remover);

module.exports = router;
