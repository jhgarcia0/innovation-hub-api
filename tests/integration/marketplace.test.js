const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../../src/db/pool', () => ({ query: jest.fn(), connect: jest.fn() }));
jest.mock('../../src/repositories/marketplaceRepository');

const marketplaceRepository = require('../../src/repositories/marketplaceRepository');
const app = require('../../src/app');

beforeAll(() => {
  process.env.JWT_SECRET = 'test_secret';
});
afterEach(() => jest.clearAllMocks());

function makeToken(payload = {}) {
  return jwt.sign(
    { id: 1, matricula: 'EF001', perfil: 'funcionario', nome: 'Ana', ...payload },
    'test_secret',
    { expiresIn: '1h' }
  );
}

const userToken = makeToken();
const adminToken = makeToken({ id: 5, perfil: 'admin' });

const beneficioMock = {
  id: 1,
  nome: 'Vale Presente R$50',
  descricao: 'Vale em loja parceira',
  custo_pontos: 200,
  estoque: 10,
  ativo: true,
  created_at: new Date().toISOString(),
};

describe('GET /marketplace/beneficios', () => {
  test('200 — retorna lista de benefícios ativos', async () => {
    marketplaceRepository.findBeneficios.mockResolvedValue([beneficioMock]);

    const res = await request(app)
      .get('/marketplace/beneficios')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toMatchObject({ nome: 'Vale Presente R$50' });
  });

  test('401 — sem token retorna não autorizado', async () => {
    const res = await request(app).get('/marketplace/beneficios');
    expect(res.status).toBe(401);
  });
});

describe('POST /marketplace/beneficios', () => {
  test('201 — admin cria benefício com sucesso', async () => {
    marketplaceRepository.createBeneficio.mockResolvedValue(beneficioMock);

    const res = await request(app)
      .post('/marketplace/beneficios')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nome: 'Vale Presente R$50', custo_pontos: 200, estoque: 10 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ nome: 'Vale Presente R$50' });
  });

  test('403 — funcionário não pode criar benefício', async () => {
    const res = await request(app)
      .post('/marketplace/beneficios')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ nome: 'Teste', custo_pontos: 100 });

    expect(res.status).toBe(403);
  });

  test('400 — campos obrigatórios ausentes', async () => {
    const res = await request(app)
      .post('/marketplace/beneficios')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nome: 'Sem custo' });

    expect(res.status).toBe(400);
  });
});

describe('POST /marketplace/beneficios/:id/resgatar', () => {
  test('201 — resgate com saldo suficiente', async () => {
    const resgateMock = {
      id: 1, usuario_id: 1, beneficio_id: 1, pontos_gastos: 200,
      created_at: new Date().toISOString(),
    };
    marketplaceRepository.resgatar.mockResolvedValue(resgateMock);

    const res = await request(app)
      .post('/marketplace/beneficios/1/resgatar')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ pontos_gastos: 200 });
  });

  test('422 — saldo insuficiente retorna erro adequado', async () => {
    const err = new Error('Saldo de pontos insuficiente');
    err.status = 422;
    marketplaceRepository.resgatar.mockRejectedValue(err);

    const res = await request(app)
      .post('/marketplace/beneficios/1/resgatar')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/saldo/i);
  });

  test('422 — benefício sem estoque retorna erro adequado', async () => {
    const err = new Error('Benefício sem estoque disponível');
    err.status = 422;
    marketplaceRepository.resgatar.mockRejectedValue(err);

    const res = await request(app)
      .post('/marketplace/beneficios/1/resgatar')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/estoque/i);
  });

  test('404 — benefício inexistente', async () => {
    const err = new Error('Benefício não encontrado ou inativo');
    err.status = 404;
    marketplaceRepository.resgatar.mockRejectedValue(err);

    const res = await request(app)
      .post('/marketplace/beneficios/999/resgatar')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(404);
  });
});

describe('GET /marketplace/meus-resgates', () => {
  test('200 — retorna histórico do usuário autenticado', async () => {
    marketplaceRepository.findResgatesByUsuario.mockResolvedValue([
      { id: 1, pontos_gastos: 200, beneficio_nome: 'Vale Presente R$50' },
    ]);

    const res = await request(app)
      .get('/marketplace/meus-resgates')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(marketplaceRepository.findResgatesByUsuario).toHaveBeenCalledWith(1);
  });
});
