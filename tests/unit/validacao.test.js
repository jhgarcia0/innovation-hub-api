// Lógica de validação de ideia extraída do domínio — sem dependências externas

function podeValidar(ideia, usuarioId, validacoesExistentes) {
  if (ideia.autor_id === usuarioId) {
    return { ok: false, status: 422, erro: 'O autor não pode validar a própria ideia' };
  }
  const jaValidou = validacoesExistentes.some(
    (v) => v.ideia_id === ideia.id && v.usuario_id === usuarioId
  );
  if (jaValidou) {
    return { ok: false, status: 409, erro: 'Você já validou esta ideia' };
  }
  return { ok: true };
}

describe('Regras de validação de ideia', () => {
  const ideia = { id: 1, autor_id: 10 };

  test('usuário diferente do autor pode validar', () => {
    const result = podeValidar(ideia, 20, []);
    expect(result).toEqual({ ok: true });
  });

  test('autor não pode validar a própria ideia', () => {
    const result = podeValidar(ideia, 10, []);
    expect(result.ok).toBe(false);
    expect(result.status).toBe(422);
    expect(result.erro).toMatch(/autor/i);
  });

  test('usuário não pode validar a mesma ideia duas vezes', () => {
    const validacoes = [{ ideia_id: 1, usuario_id: 20 }];
    const result = podeValidar(ideia, 20, validacoes);
    expect(result.ok).toBe(false);
    expect(result.status).toBe(409);
    expect(result.erro).toMatch(/já validou/i);
  });

  test('validações de outros usuários não impedem nova validação', () => {
    const validacoes = [
      { ideia_id: 1, usuario_id: 30 },
      { ideia_id: 1, usuario_id: 40 },
    ];
    const result = podeValidar(ideia, 20, validacoes);
    expect(result.ok).toBe(true);
  });

  test('validações de outras ideias não interferem', () => {
    const validacoes = [{ ideia_id: 99, usuario_id: 20 }]; // outra ideia
    const result = podeValidar(ideia, 20, validacoes);
    expect(result.ok).toBe(true);
  });

  test('conflito de validação retorna status HTTP 409', () => {
    const validacoes = [{ ideia_id: 1, usuario_id: 20 }];
    const result = podeValidar(ideia, 20, validacoes);
    expect(result.status).toBe(409);
  });

  test('tentativa do autor retorna status HTTP 422', () => {
    const result = podeValidar(ideia, 10, []);
    expect(result.status).toBe(422);
  });
});
