const request = require('supertest');
const bcrypt = require('bcrypt');

// Mock do pool para isolar do banco real
jest.mock('../../src/db/pool', () => ({
  query: jest.fn(),
  connect: jest.fn(),
}));

// Mock do repositório de usuário
jest.mock('../../src/repositories/usuarioRepository');
const usuarioRepository = require('../../src/repositories/usuarioRepository');

const app = require('../../src/app');

// Garante que JWT_SECRET está definido durante os testes
beforeAll(() => {
  process.env.JWT_SECRET = 'test_secret';
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('POST /auth/login', () => {
  test('200 — login com credenciais corretas retorna token e dados do usuário', async () => {
    const pin_hash = await bcrypt.hash('1234', 10);
    usuarioRepository.findByMatricula.mockResolvedValue({
      id: 1,
      matricula: 'EF001',
      nome: 'Ana Paula',
      perfil: 'funcionario',
      pontos: 50,
      pin_hash,
    });

    const res = await request(app).post('/auth/login').send({ matricula: 'EF001', pin: '1234' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.usuario).toMatchObject({ id: 1, nome: 'Ana Paula', perfil: 'funcionario' });
  });

  test('401 — pin incorreto retorna erro de credenciais', async () => {
    const pin_hash = await bcrypt.hash('1234', 10);
    usuarioRepository.findByMatricula.mockResolvedValue({
      id: 1,
      matricula: 'EF001',
      nome: 'Ana Paula',
      perfil: 'funcionario',
      pontos: 50,
      pin_hash,
    });

    const res = await request(app).post('/auth/login').send({ matricula: 'EF001', pin: 'errado' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/credenciais/i);
  });

  test('401 — matrícula inexistente retorna erro de credenciais', async () => {
    usuarioRepository.findByMatricula.mockResolvedValue(null);

    const res = await request(app).post('/auth/login').send({ matricula: 'NOPE', pin: '1234' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/credenciais/i);
  });

  test('400 — sem campos obrigatórios retorna bad request', async () => {
    const res = await request(app).post('/auth/login').send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test('400 — sem pin retorna bad request', async () => {
    const res = await request(app).post('/auth/login').send({ matricula: 'EF001' });

    expect(res.status).toBe(400);
  });
});
