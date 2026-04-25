require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/auth');
const usuarioRoutes = require('./routes/usuarios');
const ideiaRoutes = require('./routes/ideias');
const marketplaceRoutes = require('./routes/marketplace');
const relatorioRoutes = require('./routes/relatorios');

const app = express();

app.use(express.json());

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas
app.use('/auth', authRoutes);
app.use('/usuarios', usuarioRoutes);
app.use('/ideias', ideiaRoutes);
app.use('/marketplace', marketplaceRoutes);
app.use('/relatorios', relatorioRoutes);

// Handler global de erros (deve ser o último middleware)
app.use(errorHandler);

module.exports = app;
