const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../../src/db/pool', () => ({ query: jest.fn(), connect: jest.fn() }));
jest.mock('../../src/repositories/usuarioRepository');

const usuarioRepository = require('../../src/repositories/usuarioRepository');
const app = require('../../src/app');

beforeAll(() => {
  process.env.JWT_SECRET = 'test_secret';
});
afterEach(() => jest.clearAllMocks());

function makeToken(payload = {}) {
  return jwt.sign(
    { id: 1, matricula: 'EF001', perfil: 'admin', nome: 'Admin', ...payload },
    'test_secret',
    { expiresIn: '1h' }
  );
}

const adminToken = makeToken({ perfil: 'admin' });
const funcionarioToken = makeToken({ perfil: 'funcionario', id: 2 });

const usuarioMock = {
  id: 1,
  matricula: 'EF001',
  nome: 'Ana Paula',
  email: 'ana@eurofarma.com',
  setor: 'TI',
  perfil: 'funcionario',
  pontos: 50,
  nivel: 1,
  created_at: new Date().toISOString(),
};

describe('GET /usuarios', () => {
  test('200 — retorna lista de usuários autenticado', async () => {
    usuarioRepository.findAll.mockResolvedValue([usuarioMock]);

    const res = await request(app)
      .get('/usuarios')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toMatchObject({ matricula: 'EF001' });
  });

  test('401 — sem token retorna não autorizado', async () => {
    const res = await request(app).get('/usuarios');
    expect(res.status).toBe(401);
  });
});

describe('GET /usuarios/:id', () => {
  test('200 — retorna usuário existente', async () => {
    usuarioRepository.findById.mockResolvedValue(usuarioMock);

    const res = await request(app)
      .get('/usuarios/1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 1 });
  });

  test('404 — usuário inexistente', async () => {
    usuarioRepository.findById.mockResolvedValue(null);

    const res = await request(app)
      .get('/usuarios/999')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(404);
  });
});

describe('POST /usuarios', () => {
  test('201 — admin cria usuário com sucesso', async () => {
    usuarioRepository.create.mockResolvedValue(usuarioMock);

    const res = await request(app)
      .post('/usuarios')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ matricula: 'EF001', nome: 'Ana Paula', email: 'ana@eurofarma.com', pin: '1234' });

    expect(res.status).toBe(201);
  });

  test('403 — funcionário não pode criar usuário', async () => {
    const res = await request(app)
      .post('/usuarios')
      .set('Authorization', `Bearer ${funcionarioToken}`)
      .send({ matricula: 'EF002', nome: 'Teste', email: 'teste@test.com', pin: '1234' });

    expect(res.status).toBe(403);
  });

  test('400 — campos obrigatórios ausentes', async () => {
    const res = await request(app)
      .post('/usuarios')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nome: 'Sem matricula' });

    expect(res.status).toBe(400);
  });
});

describe('DELETE /usuarios/:id', () => {
  test('204 — admin remove usuário com sucesso', async () => {
    usuarioRepository.remove.mockResolvedValue(true);

    const res = await request(app)
      .delete('/usuarios/1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(204);
  });

  test('404 — usuário não encontrado', async () => {
    usuarioRepository.remove.mockResolvedValue(false);

    const res = await request(app)
      .delete('/usuarios/999')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(404);
  });
});
