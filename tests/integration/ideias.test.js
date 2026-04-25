const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../../src/db/pool', () => ({ query: jest.fn(), connect: jest.fn() }));
jest.mock('../../src/repositories/ideiaRepository');
jest.mock('../../src/repositories/validacaoRepository');
jest.mock('../../src/repositories/comentarioRepository');
jest.mock('../../src/repositories/usuarioRepository');

const ideiaRepository = require('../../src/repositories/ideiaRepository');
const validacaoRepository = require('../../src/repositories/validacaoRepository');
const usuarioRepository = require('../../src/repositories/usuarioRepository');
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
const gestorToken = makeToken({ id: 5, perfil: 'gestor' });

const ideiaMock = {
  id: 1,
  titulo: 'Automação de relatórios',
  resumo: 'Usar scripts para automação',
  complexidade: 'media',
  setor: 'TI',
  ai_score: 0,
  social_score: 0,
  score_hibrido: 0,
  status: 'sugestao',
  anonimo: true,
  autor_id: null,
  autor_nome: null,
  validacoes_count: 0,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

describe('GET /ideias', () => {
  test('200 — retorna lista de ideias', async () => {
    ideiaRepository.findAll.mockResolvedValue([ideiaMock]);

    const res = await request(app)
      .get('/ideias')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('401 — sem token retorna não autorizado', async () => {
    const res = await request(app).get('/ideias');
    expect(res.status).toBe(401);
  });
});

describe('POST /ideias', () => {
  test('201 — cria ideia com sucesso e concede +10 pontos', async () => {
    const ideiaRaw = { id: 1, titulo: 'Nova ideia', ai_score: 0 };
    ideiaRepository.create.mockResolvedValue(ideiaRaw);
    usuarioRepository.addPontos.mockResolvedValue();

    const res = await request(app)
      .post('/ideias')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ titulo: 'Nova ideia', resumo: 'Resumo detalhado', complexidade: 'baixa' });

    expect(res.status).toBe(201);
    expect(usuarioRepository.addPontos).toHaveBeenCalledWith(
      expect.any(Number), 10, 'publicacao_ideia', expect.any(Number)
    );
  });

  test('400 — campos obrigatórios ausentes', async () => {
    const res = await request(app)
      .post('/ideias')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ titulo: 'Sem resumo' });

    expect(res.status).toBe(400);
  });

  test('400 — complexidade inválida', async () => {
    const res = await request(app)
      .post('/ideias')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ titulo: 'Ideia', resumo: 'Resumo', complexidade: 'invalida' });

    expect(res.status).toBe(400);
  });
});

describe('PATCH /ideias/:id/status', () => {
  const ideiaRaw = { id: 1, autor_id: 99, status: 'sugestao', ai_score: 0 };

  test('200 — gestor avança status com sucesso', async () => {
    ideiaRepository.findByIdRaw.mockResolvedValue(ideiaRaw);
    ideiaRepository.updateStatus.mockResolvedValue({ ...ideiaRaw, status: 'em_analise' });
    usuarioRepository.addPontos.mockResolvedValue();

    const res = await request(app)
      .patch('/ideias/1/status')
      .set('Authorization', `Bearer ${gestorToken}`)
      .send({ status: 'em_analise' });

    expect(res.status).toBe(200);
    expect(usuarioRepository.addPontos).toHaveBeenCalledWith(99, 20, 'avanco_status_em_analise', 1);
  });

  test('403 — funcionário não pode alterar status', async () => {
    const res = await request(app)
      .patch('/ideias/1/status')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'em_analise' });

    expect(res.status).toBe(403);
  });

  test('400 — rejeição sem justificativa retorna erro', async () => {
    const res = await request(app)
      .patch('/ideias/1/status')
      .set('Authorization', `Bearer ${gestorToken}`)
      .send({ status: 'rejeitada' });

    expect(res.status).toBe(400);
  });
});

describe('POST /ideias/:id/validar', () => {
  test('201 — usuário válida ideia de outro', async () => {
    ideiaRepository.findByIdRaw.mockResolvedValue({ id: 1, autor_id: 99, ai_score: 0 });
    validacaoRepository.exists.mockResolvedValue(false);
    validacaoRepository.create.mockResolvedValue({ id: 1, ideia_id: 1, usuario_id: 1 });
    validacaoRepository.countByIdeia.mockResolvedValue(1);
    ideiaRepository.updateScores.mockResolvedValue({});
    usuarioRepository.addPontos.mockResolvedValue();

    const res = await request(app)
      .post('/ideias/1/validar')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(201);
    expect(usuarioRepository.addPontos).toHaveBeenCalledWith(1, 2, 'validacao_ideia', 1);
  });

  test('422 — autor não pode validar a própria ideia', async () => {
    ideiaRepository.findByIdRaw.mockResolvedValue({ id: 1, autor_id: 1 }); // autor_id === token id

    const res = await request(app)
      .post('/ideias/1/validar')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(422);
  });

  test('409 — usuário já validou esta ideia', async () => {
    ideiaRepository.findByIdRaw.mockResolvedValue({ id: 1, autor_id: 99 });
    validacaoRepository.exists.mockResolvedValue(true);

    const res = await request(app)
      .post('/ideias/1/validar')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(409);
  });
});
