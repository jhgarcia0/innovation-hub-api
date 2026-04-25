const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Innovation HUB API',
      version: '1.0.0',
      description: 'API REST para plataforma de inovação corporativa da Eurofarma — FIAP Global Solution M04',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Usuario: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            matricula: { type: 'string', example: 'EF001' },
            nome: { type: 'string', example: 'Ana Paula' },
            email: { type: 'string', format: 'email', example: 'ana@eurofarma.com' },
            setor: { type: 'string', example: 'TI' },
            perfil: { type: 'string', enum: ['funcionario', 'gestor', 'admin'] },
            pontos: { type: 'integer', example: 150 },
            nivel: { type: 'integer', example: 2 },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Ideia: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            titulo: { type: 'string', example: 'Automação do processo de triagem' },
            resumo: { type: 'string', example: 'Usar IA para triagem de documentos' },
            beneficios: { type: 'string', example: 'Redução de 40% no tempo de triagem' },
            complexidade: { type: 'string', enum: ['baixa', 'media', 'alta'] },
            setor: { type: 'string', example: 'Operações' },
            ai_score: { type: 'number', example: 85.0 },
            social_score: { type: 'number', example: 60.0 },
            score_hibrido: { type: 'number', example: 77.5 },
            status: {
              type: 'string',
              enum: ['sugestao', 'em_analise', 'em_implantacao', 'conhecimento_org', 'rejeitada'],
            },
            anonimo: { type: 'boolean', example: true },
            autor_id: { type: 'integer', nullable: true, example: null },
            autor_nome: { type: 'string', nullable: true, example: null },
            validacoes_count: { type: 'integer', example: 12 },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Beneficio: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            nome: { type: 'string', example: 'Vale Presente R$50' },
            descricao: { type: 'string', example: 'Vale presente em loja parceira' },
            custo_pontos: { type: 'integer', example: 200 },
            estoque: { type: 'integer', nullable: true, example: 10 },
            ativo: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Resgate: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            usuario_id: { type: 'integer', example: 5 },
            beneficio_id: { type: 'integer', example: 1 },
            pontos_gastos: { type: 'integer', example: 200 },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Mensagem de erro' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
