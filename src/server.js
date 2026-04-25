require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Innovation HUB API rodando na porta ${PORT}`);
  console.log(`Swagger UI disponivel em http://localhost:${PORT}/api-docs`);
});
